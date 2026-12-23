import { Transform, type TransformCallback } from "node:stream";
import { StringDecoder } from "node:string_decoder";

export type EmployeeCsvRow = {
  fullName: string;
  email: string;
  phone: string;
  dateOfJoining: string;
};

function stripCarriageReturn(line: string) {
  return line.endsWith("\r") ? line.slice(0, -1) : line;
}

/** Splits a byte stream into complete lines. A chunk is not a row: the unfinished tail stays in `pending`. */
export class LineTransform extends Transform {
  private pending = "";
  private readonly decoder = new StringDecoder("utf8");

  constructor() {
    super({ readableObjectMode: true, writableObjectMode: false });
  }

  override _transform(chunk: Buffer | string, _encoding: BufferEncoding, callback: TransformCallback) {
    this.pending += typeof chunk === "string" ? chunk : this.decoder.write(chunk);
    const parts = this.pending.split("\n");
    this.pending = parts.pop() ?? "";
    for (const part of parts) this.push(stripCarriageReturn(part));
    callback();
  }

  override _flush(callback: TransformCallback) {
    this.pending += this.decoder.end();
    if (this.pending.length > 0) this.push(stripCarriageReturn(this.pending));
    this.pending = "";
    callback();
  }
}

/** Turns complete CSV lines into row objects. The first line is the header. */
export class RowTransform extends Transform {
  private sawHeader = false;

  constructor() {
    super({ readableObjectMode: true, writableObjectMode: true });
  }

  override _transform(line: string, _encoding: BufferEncoding, callback: TransformCallback) {
    if (line.trim() === "") {
      callback();
      return;
    }
    if (!this.sawHeader) {
      this.sawHeader = true;
      callback();
      return;
    }
    const [fullName, email, phone, dateOfJoining] = line.split(",");
    this.push({ fullName, email, phone, dateOfJoining });
    callback();
  }
}
