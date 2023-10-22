import QueryHandler from "./QueryHandler";
import {InsightError} from "../../IInsightFacade";
import {APPLY_TOKEN} from "../QueryEBNF";

export default class TransformationHandler extends QueryHandler {
	public get applyKeys(): string[] {
		return this._applyKeys;
	}

	public get groupKeys(): string[] {
		return this._groupKeys;
	}

	private readonly transformations: object;
	private _applyKeys: string[] = [];
	private _groupKeys: string[] = [];

	constructor(transformations: object, datasetId: string) {
		super();
		this.transformations = transformations;
		this.id = datasetId;
	}

	public validateEBNF(): boolean {
		return this.validateTransformations(this.transformations);
	}

	public validateTransformations(transformation: object): boolean {
		if (Object.keys(transformation).length !== 2) {
			throw new InsightError("transformation has wrong number of fields");
		}
		if (Object.keys(transformation)[0] !== "GROUP") {
			throw new InsightError("transformation contains undefined field");
		}
		if (Object.keys(transformation)[1] !== "APPLY") {
			throw new InsightError("transformation contains undefined field");
		}
		this.validateGroup(Object.values(transformation)[0]);
		this.validateApply(Object.values(transformation)[1]);
		return true;
	}

	public validateGroup(group: object): boolean {
		this.validateKeyList(Object.values(group), "k");
		this._groupKeys = Object.values(group);
		return true;
	}

	public validateApply(apply: object): boolean {
		let applyRuleList = apply;
		if (!Array.isArray(applyRuleList)) {
			throw new InsightError("apply rule list is not of type list");
		}
		if (applyRuleList.length === 0) {
			return true;
		}
		// let applyKeys = new Array<string>();
		for (let a of applyRuleList) {
			let applyKey = Object.keys(a)[0];
			if (this.applyKeys.indexOf(applyKey) >= 0) {
				throw new InsightError("apply contains duplicate keys");
			}
			this.applyKeys.push(applyKey);
			this.validateApplyRule(a);
		}
		return true;
	}

	private validateApplyRule(applyRule: object): boolean {
		if (Object.keys(applyRule).length !== 1) {
			throw new InsightError("apply rule has wrong number of fields");
		}
		let applyKeyName = Object.keys(applyRule)[0];
		let applyRuleValue = Object.values(applyRule)[0];
		this.validateId(applyKeyName);
		if (typeof applyRuleValue !== "object") {
			throw new InsightError("apply token is not an object");
		}
		if (Object.keys(applyRuleValue).length !== 1) {
			throw new InsightError("apply token has too many fields");
		}
		let applyToken = Object.keys(applyRuleValue)[0];
		if (APPLY_TOKEN.indexOf(applyToken) < 0) {
			throw new InsightError("invalid apply token");
		}
		let key = Object.values(applyRuleValue)[0];
		if (typeof key !== "string") {
			throw new InsightError("token key is not a string");
		}
		// FIXME: magic string
		if (applyToken === "COUNT") {
			this.validateKey(key, "k");
		} else {
			this.validateKey(key, "m");
		}
		return true;
	}
}
