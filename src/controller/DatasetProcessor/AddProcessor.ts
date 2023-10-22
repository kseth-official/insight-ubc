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

export default abstract class AddProcessor extends DatasetProcessor {
	public abstract processData(id: string, content: string, kind: InsightDatasetKind): Promise<string[]>;
}
