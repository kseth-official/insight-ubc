import chai, {expect} from "chai";
import chaiAsPromised from "chai-as-promised";

// For some tests
import * as fs from "fs-extra";

import {clearDisk, getContentFromArchives} from "../resources/archives/TestUtil";

import InsightFacade from "../../src/controller/InsightFacade";

import {
	InsightDataset,
	InsightDatasetKind,
	InsightError,
	InsightResult,
	NotFoundError,
	// ResultTooLargeError,
} from "../../src/controller/IInsightFacade";

// import {folderTest} from "@ubccpsc310/folder-test";
export const persistDir = "./data";
chai.use(chaiAsPromised);

describe("InsightFacade", function () {
	let sections: string;
	let noSections: string;
	let noCourses: string;
	let notZip: string;
	let tiny: string;
	let missingField: string;
	let noResult: string;
	let twoCoursesThreeValidSections: string;

	let campus: string;
	let noIndexAtRoot: string; // done
	let oneValidRoom: string; // done
	let twoValidRooms: string; // done
	let noValidRoom: string; // done
	let indexNotHtml: string; // done
	let zeroBuildingTables: string; // done
	let twoBuildingTables: string; // done
	let zeroTable: string; // done
	let zeroRowOneTable: string; // done
	let zeroRowTwoTable: string; // done
	let oneTableTwoColumn: string; // done
	let twoTableTwoColumn: string; // done
	let oneTableThreeColumnMissingRequiredClass: string; // done
	let oneTableFourColumnMissingRequiredClass: string; // done
	let oneTableThreeColumnMissingHypertext: string; // done
	let oneTableFourColumnMissingHypertext: string; // done
	let oneTable6Column5Required1Wrong: string; // done
	let oneTable4ColumnHypertextWithoutHtm: string; // done
	let oneBuildingNotProperHTML: string; // done
	let twoBuildingNotProperHTML: string; // done
	let noRoomTable: string; // done
	let twoRoomTable: string; // done
	let invalidRoomMissingClassAttributeRoomNumber: string; // done
	let invalidRoomMissingClassAttributeCapacity: string; // done
	let invalidRoomMissingClassAttributRoomType: string; // done
	let invalidRoomMissingClassAttributeRoomFurniture: string; // done
	let invalidRoomMissingClassAttributeNothing: string; // done
	let geolocationBadURL: string;

	let idIsString: string;
	let idIsNum: string;
	let idIsNull: string;
	let idIsArray: string;
	let idIsBoolean: string;
	let idIsObject: string;

	let yearIsValidString: string;
	let yearIsInvalidString: string;
	let yearIsNum: string;
	let yearIsNull: string;
	let yearIsArray: string;
	let yearIsBoolean: string;
	let yearIsObject: string;

	let facade: InsightFacade;

	before(function () {
		sections = getContentFromArchives("pair.zip");
		noSections = getContentFromArchives("invalid_no_sections.zip");
		noCourses = getContentFromArchives("invalid_no_course.zip");
		notZip = getContentFromArchives("invalid");
		tiny = getContentFromArchives("tiny.zip");
		missingField = getContentFromArchives("invalid_missing_field.zip");
		noResult = getContentFromArchives("no_result.zip");
		twoCoursesThreeValidSections = getContentFromArchives("twoCoursesThreeValidSections.zip");

		campus = getContentFromArchives("campus.zip");
		noIndexAtRoot = getContentFromArchives("noIndexAtRoot.zip");
		oneValidRoom = getContentFromArchives("oneValidRoom.zip");
		twoValidRooms = getContentFromArchives("twoValidRooms.zip");
		noValidRoom = getContentFromArchives("noValidRoom.zip");
		indexNotHtml = getContentFromArchives("indexNotHtml.zip");
		zeroBuildingTables = getContentFromArchives("zeroBuildingTables.zip");
		twoBuildingTables = getContentFromArchives("twoBuildingTables.zip");
		zeroTable = getContentFromArchives("zeroTable.zip");
		zeroRowOneTable = getContentFromArchives("zeroRowOneTable.zip");
		zeroRowTwoTable = getContentFromArchives("zeroRowTwoTable.zip");
		oneTableTwoColumn = getContentFromArchives("oneTableTwoColumn.zip");
		twoTableTwoColumn = getContentFromArchives("twoTableTwoColumn.zip");
		oneTableThreeColumnMissingRequiredClass = getContentFromArchives("oneTableThreeColumnMissingRequiredClass.zip");
		oneTableFourColumnMissingRequiredClass = getContentFromArchives("oneTableFourColumnMissingRequiredClass.zip");
		oneTableThreeColumnMissingHypertext = getContentFromArchives("oneTableThreeColumnMissingHypertext.zip");
		oneTableFourColumnMissingHypertext = getContentFromArchives("oneTableFourColumnMissingHypertext.zip");
		oneTable6Column5Required1Wrong = getContentFromArchives("oneTable6Column5Required1Wrong.zip");
		oneTable4ColumnHypertextWithoutHtm = getContentFromArchives("oneTable4ColumnHypertextWithoutHtm.zip");
		oneBuildingNotProperHTML = getContentFromArchives("oneBuildingNotProperHTML.zip");
		twoBuildingNotProperHTML = getContentFromArchives("twoBuildingNotProperHTML.zip");
		noRoomTable = getContentFromArchives("noRoomTable.zip");
		twoRoomTable = getContentFromArchives("twoRoomTable.zip");

		invalidRoomMissingClassAttributeRoomNumber = getContentFromArchives(
			"invalidRoomMissingClassAttributeRoomNumber.zip"
		);
		invalidRoomMissingClassAttributeCapacity = getContentFromArchives(
			"invalidRoomMissingClassAttributeCapacity.zip"
		);
		invalidRoomMissingClassAttributRoomType = getContentFromArchives("invalidRoomMissingClassAttributRoomType.zip");
		invalidRoomMissingClassAttributeRoomFurniture = getContentFromArchives(
			"invalidRoomMissingClassAttributeRoomFurniture.zip"
		);
		invalidRoomMissingClassAttributeNothing = getContentFromArchives("invalidRoomMissingClassAttributeNothing.zip");

		geolocationBadURL = getContentFromArchives("geolocationBadURL.zip");
	});

	beforeEach(function () {
		clearDisk();
		facade = new InsightFacade();
	});

	describe("addDataset", function () {
		// courses/ folder cannot be found
		// it("add reject with no result", function () {
		// 	const result = facade.addDataset("d", noResult, InsightDatasetKind.Sections);
		// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
		// });

		// courses folder cannot be found - same errors here
		// it ("should reject with InsightError if no JSON formatted course contains a result key
		// - case single course", function() {
		// 	let dataset: string = getContentFromArchives("courseWithProperJSONFormattingNoResultSingleCourse.zip");
		// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
		// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
		// });

		// courses folder cannot be found - same errors here
		// it ("should reject with InsightError if no JSON formatted course contains a result key
		// - case two courses", function() {
		// 	let dataset: string = getContentFromArchives("courseWithProperJSONFormattingNoResultTwoCourses.zip");
		// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
		// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
		// });

		describe("sections", function () {
			describe("id", function () {
				it("should reject with an empty dataset id", function () {
					const result = facade.addDataset("", sections, InsightDatasetKind.Sections);
					return expect(result).to.eventually.be.rejectedWith(InsightError);
				});

				it("should reject with an underscore in id", function () {
					const result = facade.addDataset("ad_d", sections, InsightDatasetKind.Sections);
					return expect(result).to.eventually.be.rejectedWith(InsightError);
				});

				it("should reject if id is only whitespace", function () {
					const result = facade.addDataset("    ", sections, InsightDatasetKind.Sections);
					return expect(result).to.eventually.be.rejectedWith(InsightError);
				});

				it("should reject with InsightError if dataset id already exists in InsightUBC", async function () {
					// Remember to check that the number of datasets should not change after addition
					await facade.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections);

					let expected: InsightDataset[] = [{id: "id1", kind: InsightDatasetKind.Sections, numRows: 3}];

					const initialResult = await facade.listDatasets();
					expect(initialResult).to.deep.equal(expected);

					try {
						await facade.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections);
						expect.fail("Should have rejected!");
					} catch (err) {
						expect(err).to.be.instanceof(InsightError);
					}

					const finalResult = await facade.listDatasets();
					expect(finalResult).to.deep.equal(expected);
				});
			});

			describe("content", function () {
				it("reject if not a zip", function () {
					const result = facade.addDataset("d", notZip, InsightDatasetKind.Sections);
					return expect(result).eventually.rejectedWith(InsightError);
				});

				it(
					"should reject with InsightError if content provided is not a base 64 string" +
						" - case invalid characters",
					function () {
						const result = facade.addDataset("ubc", "9SvIo28gV29ybGQh?>!", InsightDatasetKind.Sections);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				it(
					"should reject with InsightError if content provided is not a base 64 string" +
						" - case odd number of characters",
					function () {
						// 15 characters here
						const result = facade.addDataset("ubc", "SGVsbG8gV29ybGQ", InsightDatasetKind.Sections);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				it("add reject if missing content field", function () {
					const result = facade.addDataset("missing_field", missingField, InsightDatasetKind.Sections);
					return expect(result).eventually.rejectedWith(InsightError);
				});
			});

			// working

			// NOT REQUIRED FOR C1
			// it ("add should reject if kind is not sections", function(){
			//     const result = facade.addDataset ("whatever", sections, InsightDatasetKind.Rooms);
			//     return expect(result).to.eventually.be.rejectedWith(InsightError);
			// })

			describe("adding a dataset", function () {
				it("should succeed and return all the datasets in InsightUBC - case 1 dataset", function () {
					const result = facade.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections);
					return expect(result).to.eventually.deep.equal(["id1"]);
				});

				it("should return ids of all previously added datasets", async function () {
					await facade.addDataset("d1", sections, InsightDatasetKind.Sections);
					await facade.addDataset("d2", sections, InsightDatasetKind.Sections);
					const result3: string[] = await facade.addDataset("d3", sections, InsightDatasetKind.Sections);

					result3.forEach((e) => expect(["d1", "d2", "d3"]).to.deep.includes(e));
				});

				it("should return ids of all previously added datasets more", async function () {
					const result1 = await facade.addDataset("d1", sections, InsightDatasetKind.Sections);
					expect(result1).deep.equals(["d1"]);

					const result2: string[] = await facade.addDataset("d2", sections, InsightDatasetKind.Sections);
					result2.forEach((e) => expect(["d1", "d2"]).to.deep.includes(e));

					const result3: string[] = await facade.addDataset(
						"d3",
						twoCoursesThreeValidSections,
						InsightDatasetKind.Sections
					);
					result3.forEach((e) => expect(["d1", "d2", "d3"]).to.deep.includes(e));
				});
			});

			// doesn't improve grade but working
			// it ("add rejects if course does not contain a section", function() {
			//     const result = facade.addDataset("d", no_sections, InsightDatasetKind.Sections);
			//     return expect(result).eventually.rejectedWith(InsightError);
			// })

			describe("persist to disk", function () {
				// From Kush
				it("should succeed and persist added dataset to disk", async function () {
					await facade.addDataset("ubc", twoCoursesThreeValidSections, InsightDatasetKind.Sections);
					let fileArray;

					try {
						fileArray = await fs.promises.readdir(persistDir);
					} catch (err) {
						expect.fail("An unexpected error was thrown instead of success!");
					}

					let numFiles: number = fileArray.length;
					expect(numFiles).to.equal(1);
				});

				it("should succeed and persist 2 datasets to disk", async function () {
					await facade.addDataset("ubc", twoCoursesThreeValidSections, InsightDatasetKind.Sections);
					await facade.addDataset("umich", twoCoursesThreeValidSections, InsightDatasetKind.Sections);

					let fileArray;

					try {
						fileArray = await fs.promises.readdir(persistDir);
					} catch (err) {
						expect.fail("An unexpected error was thrown instead of success!");
					}

					let numFiles: number = fileArray.length;
					expect(numFiles).to.equal(2);
				});
			});

			describe("valid dataset", function () {
				it(
					"should succeed if a single valid section exists in " + "the dataset - case Single Course",
					function () {
						let dataset: string = getContentFromArchives(
							"courseWithProperJSONFormattingAndResultValidSectionSingleCourse.zip"
						);
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.deep.equal(["ubc"]);
					}
				);

				it(
					"should succeed if a single valid section exists in the dataset" +
						" - case Two Courses One Invalid Section",
					function () {
						let dataset: string = getContentFromArchives(
							"courseWithProperJSONFormattingAndResultValidSectionTwoCoursesThreeInvalidOneValid.zip"
						);
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.deep.equal(["ubc"]);
					}
				);

				it(
					"should reject if no JSON formatted course with a result key contains a valid section" +
						" - case single course",
					function () {
						let dataset: string = getContentFromArchives(
							"courseWithProperJSONFormattingAndResultInvalidSectionSingleCourse.zip"
						);
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				it(
					"should reject if no JSON formatted course with a result key contains a valid section" +
						" - case two courses",
					function () {
						let dataset: string = getContentFromArchives(
							"courseWithProperJSONFormattingAndResultInvalidSectionTwoCourses.zip"
						);
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				it("rejects if no course folder", function () {
					const result = facade.addDataset("d", noCourses, InsightDatasetKind.Sections);
					return expect(result).eventually.rejectedWith(InsightError);
				});

				it(
					"should reject with InsightError loaded dataset does not entail the existence of a courses " +
						"directory" +
						" - case some other dir",
					function () {
						// Design a zip file that does not have a course's directory.
						let dataset: string = getContentFromArchives("noCoursesDirectorySomeOtherDir.zip");
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				it(
					"should reject with InsightError if no course file is properly JSON formatted" +
						" - case single course",
					function () {
						let dataset: string = getContentFromArchives(
							"noCourseWithProperJSONFormattingSingleCourse.zip"
						);
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				// it(
				// 	"should reject with InsightError if no course file is properly JSON formatted" +
				// 		" - case 2 courses",
				// 	function () {
				// 		let dataset: string = getContentFromArchives(
				//
				// 		);
				// 		const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
				// 		return expect(result).to.eventually.be.rejectedWith(InsightError);
				// 	}
				// );

				it(
					"should reject with InsightError if no JSON formatted course contains a result key" +
						" - case two courses",
					function () {
						let dataset: string = getContentFromArchives(
							"courseWithProperJSONFormattingNoResultTwoCourses.zip"
						);
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				describe("dataset field type checking", function () {
					it("should succeed if a field in a section contains an empty string", function () {
						let dataset: string = getContentFromArchives(
							"courseWithProperJSONFormattingAndResultValidSectionFieldEmptyString.zip"
						);
						const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
						return expect(result).to.eventually.deep.equal(["ubc"]);
					});

					describe("id field", function () {
						it("should succeed if id field is a string", function () {
							idIsString = getContentFromArchives("idIsString.zip");
							const result = facade.addDataset("ubc", idIsString, InsightDatasetKind.Sections);
							return expect(result).to.eventually.deep.equal(["ubc"]);
						});
						it("should succeed if id field is a number", function () {
							idIsNum = getContentFromArchives("idIsNum.zip");
							const result = facade.addDataset("ubc", idIsNum, InsightDatasetKind.Sections);
							return expect(result).to.eventually.deep.equal(["ubc"]);
						});

						// TODO: Failing tests
						// it("should reject if id field is null", function () {
						// 	idIsNull = getContentFromArchives("idIsNull.zip");
						// 	const result = facade.addDataset("ubc", idIsNull, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
						//
						// it("should reject if id field is an object", function () {
						// 	idIsObject = getContentFromArchives("idIsObject.zip");
						// 	const result = facade.addDataset("ubc", idIsObject, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
						//
						// it("should reject if id field is an array", function () {
						// 	idIsArray = getContentFromArchives("idIsArray.zip");
						// 	const result = facade.addDataset("ubc", idIsArray, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
						//
						// it("should reject if id field is a boolean", function () {
						// 	idIsBoolean = getContentFromArchives("idIsBoolean.zip");
						// 	const result = facade.addDataset("ubc", idIsBoolean, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
					});

					describe("title field", function () {
						it("should succeed if title field is a string", function () {
							idIsString = getContentFromArchives("titleIsString.zip");
							const result = facade.addDataset("ubc", idIsString, InsightDatasetKind.Sections);
							return expect(result).to.eventually.deep.equal(["ubc"]);
						});

						// TODO: Failing Tests
						// it("should reject if title field is a number", function () {
						// 	idIsNum = getContentFromArchives("titleIsNum.zip");
						// 	const result = facade.addDataset("ubc", idIsNum, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
						// it("should reject if title field is null", function () {
						// 	idIsNull = getContentFromArchives("titleIsNull.zip");
						// 	const result = facade.addDataset("ubc", idIsNull, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
						//
						// it("should reject if title field is an object", function () {
						// 	idIsObject = getContentFromArchives("titleIsObject.zip");
						// 	const result = facade.addDataset("ubc", idIsObject, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
						//
						// it("should reject if title field is an array", function () {
						// 	idIsArray = getContentFromArchives("titleIsArray.zip");
						// 	const result = facade.addDataset("ubc", idIsArray, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
						//
						// it("should reject if title field is a boolean", function () {
						// 	idIsBoolean = getContentFromArchives("titleIsBoolean.zip");
						// 	const result = facade.addDataset("ubc", idIsBoolean, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
					});

					describe("year field", function () {
						it("should succeed if year is a number", function () {
							yearIsNum = getContentFromArchives("yearIsNum.zip");
							const result = facade.addDataset("ubc", yearIsNum, InsightDatasetKind.Sections);
							return expect(result).to.eventually.deep.equal(["ubc"]);
						});

						it("should succeed if year is a valid string", function () {
							yearIsValidString = getContentFromArchives("yearIsValidString.zip");
							const result = facade.addDataset("ubc", yearIsValidString, InsightDatasetKind.Sections);
							return expect(result).to.eventually.deep.equal(["ubc"]);
						});

						it("should reject if year string contains letters", function () {
							yearIsInvalidString = getContentFromArchives("yearIsInvalidString.zip");
							const result = facade.addDataset("ubc", yearIsInvalidString, InsightDatasetKind.Sections);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						});

						it("should reject if year string contains special characters", function () {
							yearIsInvalidString = getContentFromArchives("yearIsInvalidStringWithSpecial.zip");
							const result = facade.addDataset("ubc", yearIsInvalidString, InsightDatasetKind.Sections);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						});

						it("should reject if year is null", function () {
							yearIsNull = getContentFromArchives("yearIsNull.zip");
							const result = facade.addDataset("ubc", yearIsNull, InsightDatasetKind.Sections);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						});

						it("should reject if year is an object", function () {
							yearIsObject = getContentFromArchives("yearIsObject.zip");
							const result = facade.addDataset("ubc", yearIsObject, InsightDatasetKind.Sections);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						});

						it("should reject if year is an array", function () {
							yearIsArray = getContentFromArchives("yearIsArray.zip");
							const result = facade.addDataset("ubc", yearIsArray, InsightDatasetKind.Sections);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						});

						// TODO: Failing test
						// it("should reject if year is a boolean", function () {
						// 	yearIsBoolean = getContentFromArchives("yearIsBoolean.zip");
						// 	const result = facade.addDataset("ubc", yearIsBoolean, InsightDatasetKind.Sections);
						// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
						// });
					});
				});
			});

			// string
			// number

			// object
			// array
			// boolean
			// null

			// id
			// Course
			// Title
			// Professor
			// Subject
			// Year
			// Avg
			// Pass
			// Fail
			// Audit

			// // TODO: Fix these tests to make them work like they should
			// it("should reject if valid section contains invalid field value for key - ID", function () {
			// 	// TODO
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionIDFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Course", function () {
			// 	// TODO
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionCourseFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Title", function () {
			// 	// TODO
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionTitleFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Professor", function () {
			// 	// TODO
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionProfessorFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Subject", function () {
			// 	// TODO
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionSubjectFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });

			// it("should reject if valid section contains invalid field value for key - Year", function () {
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionYearFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Audit", function () {
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionAuditFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Avg", function () {
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionAvgFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Pass", function () {
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionPassFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
			//
			// it("should reject if valid section contains invalid field value for key - Fail", function () {
			// 	let dataset: string = getContentFromArchives(
			// 		"courseWithProperJSONFormattingAndResultValidSectionSingleCourseSectionFailFieldWrong.zip"
			// 	);
			// 	const result = facade.addDataset("ubc", dataset, InsightDatasetKind.Sections);
			// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
			// });
		});

		describe("rooms", function () {
			describe("id", function () {
				it("rooms should reject with an empty dataset id", function () {
					const result = facade.addDataset("", campus, InsightDatasetKind.Rooms);
					return expect(result).to.eventually.be.rejectedWith(InsightError);
				});

				it("rooms should reject with an underscore in id", function () {
					const result = facade.addDataset("ad_d", campus, InsightDatasetKind.Rooms);
					return expect(result).to.eventually.be.rejectedWith(InsightError);
				});

				it("rooms should reject if id is only whitespace", function () {
					const result = facade.addDataset("    ", campus, InsightDatasetKind.Rooms);
					return expect(result).to.eventually.be.rejectedWith(InsightError);
				});

				it(
					"rooms should reject with InsightError if dataset id already exists in" + " InsightUBC",
					async function () {
						// Remember to check that the number of datasets should not change after addition
						await facade.addDataset("id1", campus, InsightDatasetKind.Rooms);

						let expected: InsightDataset[] = [{id: "id1", kind: InsightDatasetKind.Rooms, numRows: 364}];

						const initialResult = await facade.listDatasets();
						expect(initialResult).to.deep.equal(expected);

						try {
							await facade.addDataset("id1", campus, InsightDatasetKind.Rooms);
							expect.fail("Should have rejected!");
						} catch (err) {
							expect(err).to.be.instanceof(InsightError);
						}

						const finalResult = await facade.listDatasets();
						expect(finalResult).to.deep.equal(expected);
					}
				);
			});

			describe("content", function () {
				it("rooms reject if not a zip", function () {
					const result = facade.addDataset("d", notZip, InsightDatasetKind.Rooms);
					return expect(result).eventually.rejectedWith(InsightError);
				});

				it(
					"rooms should reject with InsightError content not base 64 string case " + "invalid characters",
					function () {
						const result = facade.addDataset("ubc", "9SvIo28gV29ybGQh?>!", InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				it(
					"rooms should reject with InsightError if content not base 64 - case odd number of " + "characters",
					function () {
						// 15 characters here
						const result = facade.addDataset("ubc", "SGVsbG8gV29ybGQ", InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					}
				);

				it("rooms add reject if missing content field", function () {
					const result = facade.addDataset("missing_field", missingField, InsightDatasetKind.Rooms);
					return expect(result).eventually.rejectedWith(InsightError);
				});

				it("rooms add reject if missing index.htm at root level", function () {
					const result = facade.addDataset("id", noIndexAtRoot, InsightDatasetKind.Rooms);

					return expect(result).eventually.rejectedWith(InsightError);
				});
			});

			describe("rooms valid dataset", function () {
				it("rooms should reject if no valid room exists in the dataset", function () {
					const result = facade.addDataset("ubc", noValidRoom, InsightDatasetKind.Rooms);
					return expect(result).to.eventually.be.rejectedWith(InsightError);
				});

				describe("index file", function () {
					// it("rooms should reject if index.htm is improperly formatted", function () {
					// 	const result = facade.addDataset("ubc", indexNotHtml, InsightDatasetKind.Rooms);
					// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
					// });

					it("rooms should reject if 0 valid building tables in index.htm", function () {
						const result = facade.addDataset("ubc", zeroBuildingTables, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});

					// FIXED TO SUCCEED INSTEAD OF REJECT
					it("rooms should succeed if 2 tables exist in index.htm", function () {
						const result = facade.addDataset("ubc", twoBuildingTables, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.deep.equal(["ubc"]);
					});
				});

				describe("index table", function () {
					it("rooms should reject if 0 tables in index.htm", function () {
						const result = facade.addDataset("ubc", zeroTable, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});

					it("rooms should reject if 0 rows in one table in index.htm", function () {
						const result = facade.addDataset("ubc", zeroRowOneTable, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});

					it("rooms should reject if 0 rows in two tables in index.htm", function () {
						const result = facade.addDataset("ubc", zeroRowTwoTable, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});

					it("rooms should reject if 2 columns in the only table in index.htm", function () {
						const result = facade.addDataset("ubc", oneTableTwoColumn, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});

					it("rooms should reject if 2 columns in two tables in index.htm", function () {
						const result = facade.addDataset("ubc", twoTableTwoColumn, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});

					it(
						"rooms should reject if 3 columns in " + "only table in index.htm don't have required classes",
						function () {
							/*
							REQUIRED CLASSES:
							<td class="views-field views-field-field-building-code">
							<td class="views-field views-field-title">
							<td class="views-field views-field-field-building-address">
						 */
							const result = facade.addDataset(
								"ubc",
								oneTableThreeColumnMissingRequiredClass,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					// TODO: need test for succeed if 3 columns in only table have only required classes

					it(
						"rooms should reject if 4 columns in " + "only table in index.htm don't have required classes",
						function () {
							/*
								REQUIRED CLASSES:
								<td class="views-field views-field-field-building-code">
								<td class="views-field views-field-title">
								<td class="views-field views-field-field-building-address">
							 */
							const result = facade.addDataset(
								"ubc",
								oneTableFourColumnMissingRequiredClass,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					it(
						"rooms should reject if 3 columns with required classes in only table in index.htm " +
							"don't have hypertext",
						function () {
							/*
								HYPERTEXT EXAMPLE:
								<a
								href="./campus/discover/buildings-and-classrooms/ALRD.htm"
								title="Building Details and Map">
								...
								</a>
							 */
							const result = facade.addDataset(
								"ubc",
								oneTableThreeColumnMissingHypertext,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					it(
						"rooms should reject if 4 columns with required classes in only table in index.htm " +
							"don't have hypertext reference",
						function () {
							/*
								HYPERTEXT EXAMPLE:
								<a
								href="./campus/discover/buildings-and-classrooms/ALRD.htm"
								title="Building Details and Map">
								...
								</a>
							 */
							const result = facade.addDataset(
								"ubc",
								oneTableFourColumnMissingHypertext,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					// TODO: need test for 3 required 1 wrong exists

					// FIXED AND MADE TO SUCCEED INSTEAD OF REJECT
					it("rooms should succeed if all 5 classes exist and 1 invalid exists", function () {
						/*
								REQUIRED CLASSES:
								<td class="views-field views-field-field-building-image">
								<td class="views-field views-field-field-building-code">
								<td class="views-field views-field-title">
								<td class="views-field views-field-field-building-address">
								<td class="views-field views-field-nothing">
							 */
						const result = facade.addDataset(
							"ubc",
							oneTable6Column5Required1Wrong,
							InsightDatasetKind.Rooms
						);
						return expect(result).to.eventually.deep.equal(["ubc"]);
					});

					it(
						"rooms should reject if 4 columns with required classes in only table in index.htm " +
							"don't have reference to building.htm file",
						function () {
							/*
								NO HTM HYPERTEXT EXAMPLE:
								<a
								href="./campus/discover/buildings-and-classrooms/ALRD"
								title="Building Details and Map">
								...
								</a>

								ALRD does not end in .htm, so is not Building.htm file
							 */
							const result = facade.addDataset(
								"ubc",
								oneTable4ColumnHypertextWithoutHtm,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					// need test for succeed if 4 columns with 3 required classes and 1 extra, extra contains hyperlink
					// required don't contain hyperlink
				});

				describe("valid building", function () {
					// it("rooms should reject if only building file not properly HTML formatted", function () {
					// 	const result = facade.addDataset("ubc", oneBuildingNotProperHTML, InsightDatasetKind.Rooms);
					// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
					// });
					//
					// it("rooms should reject if two building file not properly HTML formatted", function () {
					// 	const result = facade.addDataset("ubc", twoBuildingNotProperHTML, InsightDatasetKind.Rooms);
					// 	return expect(result).to.eventually.be.rejectedWith(InsightError);
					// });

					it("rooms should reject if linked single building file no room table", function () {
						const result = facade.addDataset("ubc", noRoomTable, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});

					// WAS PREVIOUSLY CHECKING FOR REJECTION, SHOULD ACTUALLY SUCCEED
					it("rooms should succeed if linked single building file has two valid room tables", function () {
						const result = facade.addDataset("ubc", twoRoomTable, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.deep.equal(["ubc"]);
					});
				});

				describe("valid room", function () {
					it(
						"rooms should reject if single room does not have all 5 class attributes" +
							" - missing room number",
						function () {
							/*
								<td class="views-field views-field-field-room-number">
								<td class="views-field views-field-field-room-capacity"> (missing)
								<td class="views-field views-field-field-room-type">
								<td class="views-field views-field-field-room-furniture">
								<td class="views-field views-field-nothing">
							 */
							const result = facade.addDataset(
								"ubc",
								invalidRoomMissingClassAttributeRoomNumber,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					it(
						"rooms should reject if single room does not have all 5 class attributes" +
							" - missing capacity",
						function () {
							/*
								<td class="views-field views-field-field-room-number">
								<td class="views-field views-field-field-room-capacity"> (missing)
								<td class="views-field views-field-field-room-type">
								<td class="views-field views-field-field-room-furniture">
								<td class="views-field views-field-nothing">
							 */
							const result = facade.addDataset(
								"ubc",
								invalidRoomMissingClassAttributeCapacity,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					it(
						"rooms should reject if single room does not have all 5 class attributes" +
							" - missing room type",
						function () {
							/*
								<td class="views-field views-field-field-room-number">
								<td class="views-field views-field-field-room-capacity"> (missing)
								<td class="views-field views-field-field-room-type">
								<td class="views-field views-field-field-room-furniture">
								<td class="views-field views-field-nothing">
							 */
							const result = facade.addDataset(
								"ubc",
								invalidRoomMissingClassAttributRoomType,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					it(
						"rooms should reject if single room does not have all 5 class attributes" +
							" - missing room furniture",
						function () {
							/*
								<td class="views-field views-field-field-room-number">
								<td class="views-field views-field-field-room-capacity"> (missing)
								<td class="views-field views-field-field-room-type">
								<td class="views-field views-field-field-room-furniture">
								<td class="views-field views-field-nothing">
							 */
							const result = facade.addDataset(
								"ubc",
								invalidRoomMissingClassAttributeRoomFurniture,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					it(
						"rooms should reject if single room does not have all 5 class attributes" +
							" - missing nothing",
						function () {
							/*
								<td class="views-field views-field-field-room-number">
								<td class="views-field views-field-field-room-capacity"> (missing)
								<td class="views-field views-field-field-room-type">
								<td class="views-field views-field-field-room-furniture">
								<td class="views-field views-field-nothing">
							 */
							const result = facade.addDataset(
								"ubc",
								invalidRoomMissingClassAttributeNothing,
								InsightDatasetKind.Rooms
							);
							return expect(result).to.eventually.be.rejectedWith(InsightError);
						}
					);

					it("rooms should reject if using incorrect URL for geolocation of a single room", function () {
						const result = facade.addDataset("ubc", geolocationBadURL, InsightDatasetKind.Rooms);
						return expect(result).to.eventually.be.rejectedWith(InsightError);
					});
				});
			});

			describe("rooms add success", function () {
				it("rooms add should succeed when adding campus.zip", function () {
					const result = facade.addDataset("ubc", campus, InsightDatasetKind.Rooms);
					return expect(result).to.eventually.deep.equal(["ubc"]);
				});

				it("rooms add should succeed if a single valid room exists in room dataset", function () {
					const result = facade.addDataset("ubc", oneValidRoom, InsightDatasetKind.Rooms);
					return expect(result).to.eventually.deep.equal(["ubc"]);
				});

				it("rooms add should succeed if 2 valid rooms exist in the dataset", function () {
					const result = facade.addDataset("ubc", twoValidRooms, InsightDatasetKind.Rooms);
					return expect(result).to.eventually.deep.equal(["ubc"]);
				});
			});
		});
	});

	describe("removeDataset", function () {
		// working
		it("should reject with empty id", function () {
			const result = facade.removeDataset("");
			return expect(result).eventually.rejectedWith(InsightError);
		});

		it("should reject with whitespace id", function () {
			const result = facade.removeDataset("   ");
			return expect(result).eventually.rejectedWith(InsightError);
		});

		it("should reject with underscore id", function () {
			const result = facade.removeDataset("2dfb_");
			return expect(result).eventually.rejectedWith(InsightError);
		});

		it("should reject if nothing added", function () {
			const result = facade.removeDataset("d1");
			return expect(result).eventually.rejectedWith(NotFoundError);
		});

		it("should reject if id not added", function () {
			const result = facade
				.addDataset("d2", sections, InsightDatasetKind.Sections)
				.then(() => facade.addDataset("d3", sections, InsightDatasetKind.Sections))
				.then(() => facade.removeDataset("d1"));
			return expect(result).to.eventually.be.rejectedWith(NotFoundError);
		});

		it("should remove added dataset", function () {
			const result = facade
				.addDataset("d1", tiny, InsightDatasetKind.Sections)
				.then(() => facade.addDataset("d2", sections, InsightDatasetKind.Sections))
				.then(() => facade.removeDataset("d2"))
				.then((res) => {
					expect(res).deep.equal("d2");
					return facade.listDatasets();
				});
			return expect(result).eventually.deep.equal([{id: "d1", kind: InsightDatasetKind.Sections, numRows: 2}]);
		});

		it("should remove added dataset more", function () {
			const result = facade
				.addDataset("d1", tiny, InsightDatasetKind.Sections)
				.then(() => facade.addDataset("d2", sections, InsightDatasetKind.Sections))
				.then(() => facade.removeDataset("d2"))
				.then(() => facade.addDataset("d3", sections, InsightDatasetKind.Sections))
				.then(() => facade.removeDataset("d3"))
				.then((res) => {
					expect(res).deep.equal("d3");
					return facade.listDatasets();
				});
			return expect(result).eventually.deep.equal([{id: "d1", kind: InsightDatasetKind.Sections, numRows: 2}]);
		});

		it("should remove added dataset more with error", function () {
			const result = facade
				.addDataset("d1", tiny, InsightDatasetKind.Sections)
				.then(() => facade.addDataset("d2", sections, InsightDatasetKind.Sections))
				.then(() => facade.addDataset("d3", sections, InsightDatasetKind.Sections))
				.then(() => facade.removeDataset("d2"))
				.then(() => facade.removeDataset("d3"))
				.then(() => facade.removeDataset("d2"))
				.then(() => {
					throw new Error();
				})
				.catch((err) => {
					expect(err).instanceOf(NotFoundError);
					return facade.listDatasets();
				});
			return expect(result).eventually.deep.equal([{id: "d1", kind: InsightDatasetKind.Sections, numRows: 2}]);
		});

		// From Kush
		it("should fulfill with the id of the removed dataset", function () {
			const result = facade
				.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections)
				.then(() => facade.removeDataset("id1"));

			return expect(result).to.eventually.deep.equal("id1");
		});

		it("should succeed on valid id and remove disk cache for the dataset", async function () {
			// const [addResult, initialArray, removeResult, fileArray] = await Promise.all(
			//     [facade.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections),
			//         fs.promises.readdir(persistDir),
			//         facade.removeDataset("id1"),
			//         fs.promises.readdir(persistDir)
			//     ]
			// ); - Using Promise all causing flakiness

			await facade.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections);

			let initialArray;
			try {
				initialArray = await fs.promises.readdir(persistDir);
			} catch (err) {
				expect.fail("An unexpected error occurred while getting initialArray!");
			}

			await facade.removeDataset("id1");

			let finalArray;
			try {
				finalArray = await fs.promises.readdir(persistDir);
			} catch (err) {
				expect.fail("An unexpected error occurred while getting finalArray!");
			}

			let initialFiles: number = initialArray.length;
			let finalFiles: number = finalArray.length;

			expect(initialFiles).to.equal(1);
			expect(finalFiles).to.equal(0);

			// try {
			//     const readResult = await fs.promises.readdir(persistDir);
			//     expect.fail("No directory found error (ENOENT) should have been thrown!");
			// } catch (err) {
			//     let error = err as Error;
			//     // console.error(error);
			//
			//     if (!error.message.includes("ENOENT")) {
			//         expect.fail("An unexpected error was thrown!")
			//     }
			//
			//     // Test has passed
			// } // Testing for no directory, but approach was incorrect as there will be a directory.
		});

		it("should succeed on valid id and remove memory cache for the dataset", async function () {
			await facade.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections);
			await facade.removeDataset("id1");
			const listResult = await facade.listDatasets();

			let expected: InsightDataset[] = [];

			// Validation
			expect(listResult).to.deep.equal(expected);
		});
	});

	describe("listDataset", function () {
		it("should return empty", function () {
			const result = facade.listDatasets();
			return expect(result).eventually.deep.equals([]);
		});

		it("should fullfill", function () {
			const result = facade.listDatasets();
			return expect(result).eventually.fulfilled;
		});

		it("should returns list of added datasets", function () {
			const result = facade.addDataset("d1", tiny, InsightDatasetKind.Sections).then(() => facade.listDatasets());
			return expect(result).eventually.deep.equals([{id: "d1", kind: InsightDatasetKind.Sections, numRows: 2}]);
		});

		it("multiple", async function () {
			const d1 = await facade.addDataset("d1", tiny, InsightDatasetKind.Sections);
			const d2 = await facade.addDataset("d2", tiny, InsightDatasetKind.Sections);
			const list = await facade.listDatasets();

			let expected = [
				{id: "d1", kind: InsightDatasetKind.Sections, numRows: 2},
				{id: "d2", kind: InsightDatasetKind.Sections, numRows: 2},
			];

			// Validation
			expect(list.length).to.equal(2);

			// https://stackoverflow.com/questions/37688095/chai-js-compare-arrays-without-considering-order
			expected.forEach((e) => expect(list).deep.includes(e));
		});

		it("should succeed and list all datasets in InsightUBC", async function () {
			// Setup and Execution
			const id1Result = await facade.addDataset("id1", twoCoursesThreeValidSections, InsightDatasetKind.Sections);
			const id2Result = await facade.addDataset("id2", twoCoursesThreeValidSections, InsightDatasetKind.Sections);
			const id3Result = await facade.addDataset("id3", sections, InsightDatasetKind.Sections);
			const id4Result = await facade.listDatasets();

			let expected: InsightDataset[] = [
				{id: "id1", kind: InsightDatasetKind.Sections, numRows: 3},
				{id: "id2", kind: InsightDatasetKind.Sections, numRows: 3},
				{id: "id3", kind: InsightDatasetKind.Sections, numRows: 64612},
			];

			// Validation
			expect(id4Result.length).to.equal(3);

			// https://stackoverflow.com/questions/37688095/chai-js-compare-arrays-without-considering-order
			expected.forEach((e) => expect(id4Result).deep.includes(e));
		});
	});
});

// describe("performQuery", function() {
// 	let qFacade: InsightFacade;
//
// 	before(function() {
// 		clearDisk()
// 		qFacade = new InsightFacade()
// 		return qFacade.addDataset("sections", sections, InsightDatasetKind.Sections)
// 			.then(() => qFacade.addDataset("tiny", tiny, InsightDatasetKind.Sections))
// 	})
//
// 	function errorValidator(error: unknown): error is Error {
// 		return error === "InsightError" || error === "ResultTooLargeError"
// 	}
//
// 	function assertOnError(actual: unknown, expected: Error): void {
// 		if (expected === "InsightError") {
// 			expect(actual).to.be.instanceOf(InsightError);
// 		} else if (expected === "ResultTooLargeError") {
// 			expect(actual).to.be.instanceOf(ResultTooLargeError);
// 		} else {
// 			expect.fail("unexpected error")
// 		}
// 	}
//
// 	function assertOnResult(actual: unknown, expected: Output): void {
// 		expect(actual).to.deep.equal(expected);
// 	}
//
// 	function target(input: Input): Output {
// 		return qFacade.performQuery(input);
// 	}
//
// 	folderTest<Input, Output, Error>(
// 		"performQuery",
// 		target,
// 		"./test/resources/queries",
// 		{
// 			errorValidator,
// 			assertOnError,
// 			assertOnResult
// 		}
// 	)
// })
