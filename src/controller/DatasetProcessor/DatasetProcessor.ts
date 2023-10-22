import JSZip from "jszip";
import {InsightDataset, InsightError} from "../IInsightFacade";
import {RetrieveMode} from "./RetrieveMode";
import * as fs from "fs-extra";
import {Dir} from "fs";
import ErrorStrings from "../ErrorStrings";
import ZipUtility from "../Utility/ZipUtility";
import FSUtility from "../Utility/FSUtility";

export const REQUIRED_SECTION_FIELDS: string[] = [
	"id",
	"Course",
	"Title",
	"Professor",
	"Subject",
	"Year",
	"Avg",
	"Pass",
	"Fail",
	"Audit",
];

export const persistDir = "data";

export default abstract class DatasetProcessor {
	protected readonly error: ErrorStrings = new ErrorStrings();
	protected readonly zipUtil: ZipUtility = new ZipUtility();
	protected readonly fsUtil: FSUtility = new FSUtility();

	protected checkIDCorrectlyFormatted(id: string): string | null {
		// regex testing does not work throws RangeError: Maximum call stack size exceeded - have to do manually
		if (id === "" || id.includes("_")) {
			console.log("id incorrectly formatted empty string or contains underscore\n");
			return "id incorrectly formatted empty string or contains underscore";
		}

		for (let i = 0; i < id.length; i++) {
			if (id[i] !== " ") {
				break;
			}

			if (i === id.length - 1) {
				console.log("id incorrectly formatted only whitespaces\n");
				return "id incorrectly formatted with only whitespaces";
			}
		}

		return null;
	}

	protected isContentABase64String(content: string): boolean {
		// Following https://stackoverflow.com/questions/7860392/determine-if-string-is-in-base64-using-javascript
		// let base64regex: RegExp = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;

		// if (!content.endsWith("=")) {
		// 	return false;
		// 	// throw new InsightError("content not a base64 string - does not end with an equal to sign");
		// }
		// if content length is not a multiple of 4 FIXME: This check is optimized but linter hates bitwise & why????
		if (content.length % 4 !== 0) {
			return false;
			// throw new InsightError("content not a base64 string - length not a multiple of 4");
		}

		// console.log(this.content);
		// FIXME: RangeError: Maximum call stack size exceeded when content represents pair.zip
		return true;
	}

	/*  EFFECTS: If value is a string, converts it to a compatible number or returns NaN if the characters leading up to
				 the first non-number character is not a string.
				 If value is a number returns it as is.
				 Throws an Error if the value is passed is neither a number nor a string.
	 */
	protected convertToNumber(value: any): number {
		if (!(typeof value === "number" || typeof value === "string")) {
			throw new Error("Value passed is not a number or string");
		}

		if (typeof value === "string") {
			return Number(value);
		}
		return value;
	}

	// EFFECTS: Checks if the value passed is a string that can be converted to a number.
	protected canConvertToNumber(value: any): boolean {
		let converted: number;
		try {
			converted = this.convertToNumber(value);
		} catch (e) {
			// value is neither a number nor a string
			return false;
		}

		return !Number.isNaN(converted);
	}
}
