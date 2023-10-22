export default class ErrorStrings {
	public incorrectFieldTypeError() {
		return (
			"valid course with result and section with required fields but none no section with all " +
			"correct field types"
		);
	}

	public missingQueryKeysError() {
		return "valid course with result but no section with all possible query keys";
	}

	public noResultError() {
		return "course file in JSON exists but none contain a result key";
	}

	public JSONParseError() {
		return "no course file with a JSON format";
	}
}
