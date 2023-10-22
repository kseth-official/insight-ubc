export const SECTION_M_FIELD: string[] = ["avg", "pass", "fail", "audit", "year"];
export const ROOM_M_FIELD: string[] = ["lat", "lon", "seats"];
export const SECTION_S_FIELD: string[] = ["dept", "id", "instructor", "title", "uuid"];
export const ROOM_S_FIELD: string[] = [
	"fullname",
	"shortname",
	"number",
	"name",
	"address",
	"type",
	"furniture",
	"href",
];
export const LOGIC: string[] = ["AND", "OR"];
export const M_COMPARATOR: string[] = ["LT", "GT", "EQ"];
export const S_COMPARISON: string = "IS";
export const NEGATION: string = "NOT";
export const APPLY_TOKEN: string[] = ["MAX", "MIN", "AVG", "COUNT", "SUM"];
export const DIRECTION: string[] = ["UP", "DOWN"];
export const NO_WHITESPACE: RegExp = /\S/;
export const ID_STRING: RegExp = /^[^_]+$/;
export const INPUT_STRING: RegExp = /^[*]?[^*]*[*]?$/;
