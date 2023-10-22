import {Request, Response} from "express";
import InsightFacade from "../controller/InsightFacade";
import {InsightDatasetKind, InsightError, NotFoundError} from "../controller/IInsightFacade";

const facade = new InsightFacade();

export default class EndpointHandler {
	/**
	 * The next two methods handle the echo service.
	 * These are almost certainly not the best place to put these, but are here for your reference.
	 * By updating the Server.echo function pointer above, these methods can be easily moved.
	 */
	public echo(req: Request, res: Response) {
		try {
			console.log(`Server::echo(..) - params: ${JSON.stringify(req.params)}`);
			const response = this.performEcho(req.params.msg);
			res.status(200).json({result: response});
		} catch (err) {
			res.status(400).json({error: (err as Error).message});
		}
	}

	private performEcho(msg: string): string {
		if (typeof msg !== "undefined" && msg !== null) {
			return `${msg}...${msg}`;
		} else {
			return "Message not provided";
		}
	}

	public async getDataset(req: Request, res: Response) {
		console.log("Server::getDataset(..)");
		let response = await facade.listDatasets();
		res.status(200).json({result: response});
	}

	public async postDataset(req: Request, res: Response) {
		console.log(`Server::postDataset(..) - body: ${JSON.stringify(req.body)}`);
		if (!(typeof req.body === "object")) {
			throw new InsightError("body not an object");
		}
		try {
			let response = await facade.performQuery(req.body);
			res.status(200).json({result: response});
		} catch (err) {
			res.status(400).json({error: (err as Error).message});
		}
	}

	public async putDataset(req: Request, res: Response) {
		try {
			console.log(`Server::putDataset(..) - params: ${JSON.stringify(req.params)}`);
			let requestEntries = Object.entries(req.params);

			let id;
			let kind;

			for (const entry of requestEntries) {
				if (entry.at(0) === "id") {
					id = entry.at(1);
				} else if (entry.at(0) === "kind") {
					kind = entry.at(1);
				}
			}

			let zipBuffer: Buffer = req.body;
			let zipAsBase64 = zipBuffer.toString("base64");

			if (typeof id !== "string") {
				throw new InsightError("id was not a string");
			}

			if (typeof kind !== "string") {
				throw new InsightError("kind was not a string");
			}

			if (!(kind === InsightDatasetKind.Sections || kind === InsightDatasetKind.Rooms)) {
				throw new InsightError("kind must be 'sections' or 'rooms'. Please try again");
			}

			let response = await facade.addDataset(id, zipAsBase64, kind);
			res.status(200).json({result: response});
		} catch (err: unknown) {
			res.status(400).json({error: (err as Error).message});
		}
	}

	public async deleteDataset(req: Request, res: Response) {
		try {
			console.log(`Server::deleteDataset(..) - params: ${JSON.stringify(req.params)}`);
			let requestEntries = Object.entries(req.params);

			let id;

			for (const entry of requestEntries) {
				if (entry.at(0) === "id") {
					id = entry.at(1);
				}
			}

			if (typeof id !== "string") {
				throw new InsightError("id was not a string");
			}

			let response = await facade.removeDataset(id);
			res.status(200).json({result: response});
		} catch (err: unknown) {
			if (err instanceof NotFoundError) {
				res.status(404).json({error: (err as Error).message});
			} else if (err instanceof InsightError) {
				res.status(400).json({error: (err as Error).message});
			}
		}
	}

	private extractMessageFrom(err: unknown): string {
		let message: string = "default message";
		let entries;
		try {
			entries = Object.entries(err as object);
		} catch (e) {
			return "casting to object failed";
		}

		for (const entry of entries) {
			if (entry?.at(0) === "message") {
				message = entry.at(1) as string;
			}
		}

		return message;
	}
}
