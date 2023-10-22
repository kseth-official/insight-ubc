import {InsightDatasetKind, InsightError} from "../IInsightFacade";
import JSZip from "jszip";
import SectionsDataset from "../Dataset/SectionsDataset";
import Course from "../Dataset/Course";
import Section from "../Dataset/Section";
import * as fs from "fs-extra";

import DatasetProcessor, {persistDir, REQUIRED_SECTION_FIELDS} from "./DatasetProcessor";
import {RetrieveMode} from "./RetrieveMode";
import ZipUtility from "../Utility/ZipUtility";
import FSUtility from "../Utility/FSUtility";
import AddProcessor from "./AddProcessor";

const BASE_10: number = 10;

const ID = "id";
const COURSE = "Course";
const TITLE = "Title";
const PROFESSOR = "Professor";
const SUBJECT = "Subject";
const YEAR = "Year";
const AVG = "Avg";
const PASS = "Pass";
const FAIL = "Fail";
const AUDIT = "Audit";
const SECTION = "Section";
const OVERALL = "overall";

const NUMBER_VALUE_FOR_EMPTY_STRING: number = -1;
const YEAR_WHEN_SECTION_IS_OVERALL: number = 1900;

export default class SectionsAddProcessor extends AddProcessor {
	constructor() {
		super();
	}

	public async processData(id: string, content: string, kind: InsightDatasetKind): Promise<string[]> {
		let idFormatError: string | null = this.checkIDCorrectlyFormatted(id);
		if (idFormatError !== null) {
			throw new InsightError(idFormatError);
		}

		let isBase64: boolean = this.isContentABase64String(content);

		if (!isBase64) {
			console.log("content not base64 string\n");
			throw new InsightError("content not base64 string");
		}

		let dataDirectoryExists: boolean = await this.fsUtil.doesDataDirectoryExist();

		// console.log("Does data directory exist on disk?" + dataDirectoryExists);

		let datasetsOnDisk: string[] = [];

		if (dataDirectoryExists) {
			datasetsOnDisk = await this.fsUtil.retrieveDatasetsOnDisk(RetrieveMode.DATASET_IDS);
			if (datasetsOnDisk.includes(id)) {
				console.log("id already exists\n");
				throw new InsightError("id already exists");
			}
		}

		// Unzipping
		let zip: JSZip = await this.zipUtil.loadBase64StringAsZip(content);

		this.zipUtil.checkZipHasSingleFolderWithName(zip, "courses");

		let coursesFolder = zip.folder("courses");

		this.zipUtil.checkFolderHasFilesInIt(coursesFolder);

		let dataset: SectionsDataset = new SectionsDataset(id, kind);

		let error = await this.constructValidDataset(coursesFolder, dataset);

		if (error !== "") {
			throw new InsightError(error);
		}

		await this.fsUtil.persistToDisk(dataset, dataDirectoryExists);

		datasetsOnDisk.push(id);

		return Promise.resolve(datasetsOnDisk);
	}

	/*
		REQUIRES: section is a valid section.
		EFFECTS: Constructs a Section object from section
	 */
	private constructSection(section: any): Section {
		if (!section) {
			throw new Error("section is null");
		}
		if (typeof section !== "object") {
			throw new Error("section is not of type object");
		}

		let uuid = section[ID].toString();
		let id = section[COURSE].toString();
		let title = section[TITLE].toString();
		let instructor = section[PROFESSOR].toString();
		let dept = section[SUBJECT].toString();

		let year;
		let avg;
		let pass;
		let fail;
		let audit;
		try {
			year = this.handleYear(section);
			avg = this.convertToNumber(section[AVG]);
			pass = this.convertToNumber(section[PASS]);
			fail = this.convertToNumber(section[FAIL]);
			audit = this.convertToNumber(section[AUDIT]);
		} catch (e) {
			throw new Error("Section was invalid");
		}

		return new Section(uuid, id, title, instructor, dept, year, avg, pass, fail, audit);
	}

	private handleYear(section: any) {
		if (Object.keys(section).includes(SECTION) && section[SECTION] === OVERALL) {
			return YEAR_WHEN_SECTION_IS_OVERALL;
		}
		return this.convertToNumber(section[YEAR]);
	}

	private async constructValidDataset(coursesFolder: JSZip | null, dataset: SectionsDataset): Promise<string> {
		let error: string = "";
		let numValidSections = 0;
		let numSections = 0;

		let allFileStrings = await this.zipUtil.retrieveAllFilesIn(coursesFolder);

		for (const fileString of allFileStrings) {
			let courseJSON;
			try {
				courseJSON = JSON.parse(fileString);
			} catch (err) {
				error = this.error.JSONParseError();
				continue;
			}
			if (!Object.keys(courseJSON).includes("result")) {
				error = this.error.noResultError();
				continue;
			}

			// Create a new course
			let course: Course = new Course();

			const errorAndValidSections = this.constructValidCourse(
				courseJSON,
				numSections,
				error,
				numValidSections,
				course
			);

			error = errorAndValidSections.error;
			numValidSections = errorAndValidSections.numValidSections;

			dataset._numRows = numValidSections;
			dataset.addCourse(course);
		}

		if (numValidSections > 0) {
			error = "";
		}

		return error;
	}

	private constructValidCourse(
		courseJSON: any,
		numSections: number,
		error: string,
		numValidSections: number,
		course: Course
	) {
		let sectionArray = courseJSON["result"];
		sectionLoop: for (const section of sectionArray) {
			numSections++;

			let sectionFieldNames = Object.keys(section);

			for (const requiredField of REQUIRED_SECTION_FIELDS) {
				if (!sectionFieldNames.includes(requiredField)) {
					error = this.error.missingQueryKeysError();
					continue sectionLoop;
				}
			}

			if (!this.areAllRequiredFieldsTheCorrectType(section)) {
				error = this.error.incorrectFieldTypeError();
				continue;
			}

			// section is valid
			numValidSections++;

			// create a Section instance from the valid section
			let toAdd: Section = this.constructSection(section);

			course.addSection(toAdd);
		}
		return {error, numValidSections};
	}

	/*
		EFFECTS: Verifies that all the fields in section are the correct type.
		ID 			should be a string or number
		COURSE 		should be a string or number
		TITLE		should be a string
		PROFESSOR	should be a string
		SUBJECT		should be a string
		YEAR		should be a number or a string that can be converted to a number ex: "2003"
		AVG			should be a number or a string that can be converted to a number ex: "72.3"
		PASS		should be a number or a string that can be converted to a number ex: "42"
		FAIL		should be a number or a string that can be converted to a number ex: "12"
		AUDIT		should be a number or a string that can be converted to a number ex: "0"
	 */
	private areAllRequiredFieldsTheCorrectType(section: any): boolean {
		if (typeof section[ID] !== "string" && typeof section[ID] !== "number") {
			return false;
		}
		if (typeof section[COURSE] !== "string" && typeof section[COURSE] !== "number") {
			return false;
		}
		if (typeof section[TITLE] !== "string") {
			return false;
		}
		if (typeof section[PROFESSOR] !== "string") {
			return false;
		}
		if (typeof section[SUBJECT] !== "string") {
			return false;
		}
		if (typeof section[YEAR] !== "number" && !this.canConvertToNumber(section[YEAR])) {
			return false;
		}
		if (typeof section[AVG] !== "number" && !this.canConvertToNumber(section[AVG])) {
			return false;
		}
		if (typeof section[PASS] !== "number" && !this.canConvertToNumber(section[PASS])) {
			return false;
		}
		if (typeof section[FAIL] !== "number" && !this.canConvertToNumber(section[FAIL])) {
			return false;
		}
		return !(typeof section[AUDIT] !== "number" && !this.canConvertToNumber(section[AUDIT]));
	}
}
