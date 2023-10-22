import Section from "./Section";

export default class Course {
	private readonly result: Section[] = new Array<Section>();
	public addSection(section: Section): void {
		this.result.push(section);
	}

	public get _result(): Section[] {
		return this.result;
	}
}
