import Decimal from "decimal.js";
export default class TransformationsEngine {
	private readonly transformation: object;
	private data: object[];
	private groups: object[][] = [[]];

	constructor(transformation: object, data: object[]) {
		this.data = data;
		this.transformation = transformation;
	}

	public async performTransformations(): Promise<object[]> {
		this.performGroup();
		return await this.performApply();
	}

	private performGroup() {
		let keys = Object.values(this.transformation)[0];
		this.data = this.data.sort(this.groupMultiComparator(keys));

		let prev = this.data[0];
		let i: number = 0;

		for (let d of this.data) {
			if (this.belongsToSameGroup(d, prev, keys)) {
				this.groups[i].push(d);
				prev = d;
			} else {
				let newArray = [d];
				this.groups.push(newArray);
				i++;
			}
			prev = d;
		}
	}

	// FIXME: duplication
	private groupMultiComparator(sortKeys: string[]) {
		return function (a: object, b: object) {
			for (let k of sortKeys) {
				if (k.indexOf("_") >= 0) {
					k = k.split("_")[1];
				}
				let ai = Object.keys(a).indexOf(k);
				let bi = Object.keys(b).indexOf(k);
				let av = Object.values(a)[ai];
				let bv = Object.values(b)[bi];
				if (av > bv) {
					return 1;
				} else if (av < bv) {
					return -1;
				}
			}
			return 0;
		};
	}

	private belongsToSameGroup(data: object, group_member: object, keys: string[]): boolean {
		for (let k of keys) {
			k = k.split("_", 2)[1];
			let dataIndex = Object.keys(data).indexOf(k);
			let groupIndex = Object.keys(group_member).indexOf(k);
			let dataValue = Object.values(data)[dataIndex];
			let groupValue = Object.values(group_member)[groupIndex];

			if (dataValue !== groupValue) {
				return false;
			}
		}
		return true;
	}

	// private async performApply(): Promise<object[]> {
	// 	let applyResult: object[] = [];
	// 	let applyRules = Object.values(this.transformation)[1];
	// 	if (!Array.isArray(applyRules)) {
	// 		throw new Error("rules not in an array");
	// 	}
	//
	// }

	// This is less of a problem for performance
	private async performApply(): Promise<object[]> {
		let applyResult: object[] = [];
		let applyRules = Object.values(this.transformation)[1];
		if (!Array.isArray(applyRules)) {
			throw new Error("rules not in an array");
		}

		for await (let group of this.groups) {
			let groupMember = group[0];

			await Promise.all(
				applyRules.map(async (rule) => {
					let applyObj = await this.applyRuleOnGroup(group, rule);
					groupMember = Object.assign(groupMember, applyObj);
				})
			);

			// for(let rule of applyRules) {
			// 	let applyObj = this.applyRuleOnGroup(group, rule);
			// 	groupMember = Object.assign(groupMember, applyObj);
			// }

			applyResult.push(groupMember);
		}
		return applyResult;
	}

	private async applyRuleOnGroup(group: object[], applyRule: object): Promise<object> {
		let applyKey = Object.keys(applyRule)[0];
		let applyToken = Object.keys(Object.values(applyRule)[0])[0];
		let key = Object.values(Object.values(applyRule)[0])[0];

		if (typeof key !== "string") {
			throw new Error("apply key not string");
		}

		let value;

		switch (applyToken) {
			case "MAX":
				value = await this.applyMinMax(group, key, 0);
				break;
			case "MIN":
				value = await this.applyMinMax(group, key, 1);
				break;
			case "AVG":
				value = await this.applyAvgSum(group, key, 0);
				break;
			case "COUNT":
				value = await this.applyCOUNT(group, key);
				break;
			case "SUM":
				value = await this.applyAvgSum(group, key, 1);
				break;
			default:
				throw new Error("apply bad token");
		}

		return {[applyKey]: value};
	}

	// 0 for Max
	// 1 for Min
	private async applyMinMax(group: object[], key: string, operator: number): Promise<number> {
		key = key.split("_", 2)[1];
		let objIndex = Object.keys(group[0]).indexOf(key);
		let minMax: number = Object.values(group[0])[objIndex];

		for (let d of group) {
			objIndex = Object.keys(d).indexOf(key);
			let objValue = Object.values(d)[objIndex];
			if (operator === 0) {
				if (objValue > minMax) {
					minMax = objValue;
				}
			} else if (operator === 1) {
				if (objValue < minMax) {
					minMax = objValue;
				}
			}
		}

		return minMax;
	}

	// 0 for Avg
	// 1 for Sum
	private async applyAvgSum(group: object[], key: string, operator: number): Promise<number> {
		let sum = new Decimal(0);

		key = key.split("_", 2)[1];

		for (let d of group) {
			let objIndex = Object.keys(d).indexOf(key);
			let objValue = new Decimal(Object.values(d)[objIndex]);
			sum = Decimal.add(sum, objValue);
		}

		if (operator === 0) {
			let avg = sum.toNumber() / group.length;
			return Number(avg.toFixed(2));
		}

		if (operator === 1) {
			return Number(sum.toFixed(2));
		}

		throw new Error("avg sum bad operator");
	}

	private async applyCOUNT(group: object[], key: string): Promise<number> {
		let uniqueFields: object[] = [];
		key = key.split("_")[1];
		for (let d of group) {
			let objIndex = Object.keys(d).indexOf(key);
			let objValue = Object.values(d)[objIndex];
			if (uniqueFields.indexOf(objValue) < 0) {
				uniqueFields.push(objValue);
			}
		}
		return uniqueFields.length;
	}
}
