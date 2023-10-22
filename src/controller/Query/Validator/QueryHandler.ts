import {InsightDatasetKind, InsightError} from "../../IInsightFacade";
import {ID_STRING, NO_WHITESPACE, ROOM_M_FIELD, ROOM_S_FIELD, SECTION_M_FIELD, SECTION_S_FIELD} from "../QueryEBNF";

export default abstract class QueryHandler {
	private _id: string = "";
	private _kind: string = "";

	public get kind(): string {
		return this._kind;
	}

	public set kind(value: string) {
		this._kind = value;
	}

	public get id(): string {
		return this._id;
	}

	public set id(value: string) {
		this._id = value;
	}

	public abstract validateEBNF(): boolean;

	// TODO: refactor for less painful type narrowing
	public validateObject(objToValidate: object, keys: string[], types: string[]): boolean {
		if (!objToValidate) {
			throw new InsightError("object is null");
		}
		if (Object.keys(objToValidate).length !== keys.length) {
			throw new InsightError("wrong number of fields");
		}
		for (let i in keys) {
			let objKey = Object.keys(objToValidate)[i];
			if (objKey !== keys[i]) {
				throw new InsightError("undefined field");
			}
		}

		for (let i in types) {
			let objValueType = typeof Object.values(objToValidate)[i];
			// if (types[i] === "Array") {
			// 	if (!Array.isArray(objValueType)) {
			// 		throw new InsightError("not a list")
			// 	}
			// } else {
			if (objValueType !== types[i]) {
				throw new InsightError("invalid type detected");
			}
			// }
		}
		return true;
	}

	public validateKeyList(keyList: unknown, keyType: string): boolean {
		if (!Array.isArray(keyList)) {
			throw new InsightError("key list is not of type list");
		}
		if (keyList.length === 0) {
			throw new InsightError("no keys given");
		}
		if (keyType === "a") {
			for (let c of keyList) {
				this.validateAnyKey(c.toString());
			}
		} else {
			for (let c of keyList) {
				this.validateKey(c.toString(), keyType);
			}
		}
		return true;
	}

	// TODO: extract this to InsightFacade
	public validateId(id: string): boolean {
		if (!id) {
			throw new InsightError("id is null");
		}
		if (!ID_STRING.test(id) || !NO_WHITESPACE.test(id)) {
			throw new InsightError("key contains invalid id");
		}
		return true;
	}

	public validateAnyKey(key: string): boolean {
		let isKey: boolean = false;
		try {
			isKey = this.validateKey(key, "k");
			if (isKey) {
				return true;
			}
		} catch (e) {
			if (key && ID_STRING.test(key) && NO_WHITESPACE.test(key)) {
				return true;
			}
		}
		throw new InsightError("invalid anyKey");
	}

	// keyType is a string flag that describes which type of key to constrain on
	// "m" for mKey
	// "s" for sKey
	// "k" for either of the two
	public validateKey(key: string, keyType: string): boolean {
		let splitKey: string[] = key.split("_", 2);

		let id = splitKey[0];
		this.validateId(id);
		if (this._id === "") {
			this._id = id;
		}
		if (this._id !== id) {
			throw new InsightError("query contains multiple datasets");
		}
		let {mIndex, sIndex} = this.findAndSetKeys(splitKey[1]);

		if (keyType === "m") {
			if (mIndex < 0) {
				throw new InsightError("key contains invalid mField");
			}
			return true;
		}
		if (keyType === "s") {
			if (sIndex < 0) {
				throw new InsightError("key contains invalid sField");
			}
			return true;
		}
		if (keyType === "k") {
			if (mIndex >= 0) {
				return true;
			}
			if (sIndex >= 0) {
				return true;
			}
			throw new InsightError("key contains invalid field");
		}
		throw new Error("invalid key type");
	}

	private findAndSetKeys(key: string) {
		let mSectionIndex = SECTION_M_FIELD.indexOf(key);
		let mRoomIndex = ROOM_M_FIELD.indexOf(key);
		let sSectionIndex = SECTION_S_FIELD.indexOf(key);
		let sRoomIndex = ROOM_S_FIELD.indexOf(key);

		if (this._kind === "") {
			if (mSectionIndex >= 0 || sSectionIndex >= 0) {
				this._kind = InsightDatasetKind.Sections;
				return {mIndex: mSectionIndex, sIndex: sSectionIndex};
			} else if (mRoomIndex >= 0 || sRoomIndex >= 0) {
				this._kind = InsightDatasetKind.Rooms;
				return {mIndex: mRoomIndex, sIndex: sRoomIndex};
			} else {
				throw new InsightError("invalid key given");
			}
		} else if (this._kind === InsightDatasetKind.Sections) {
			return {mIndex: mSectionIndex, sIndex: sSectionIndex};
		} else if (this._kind === InsightDatasetKind.Rooms) {
			return {mIndex: mRoomIndex, sIndex: sRoomIndex};
		}
		throw new Error("invalid kind detected");
	}
}
