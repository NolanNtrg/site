import { parseSync } from "oxc-parser";
import { Schema as S } from "effect";

const field = S.NonEmptyString.check(S.isTrimmed());
const register = S.Array(
  S.Struct({ file: field, directive: field, owner: field, reason: field, removeWhen: field }),
);
export function inspect(file: string, source: string) {
  const { comments, errors } = parseSync(file, source);
  if (errors.length) throw new Error(file + " " + errors[0]?.message);
  return comments.flatMap(({ value }) =>
    value
      .split("\n")
      .filter((line) =>
        /(?:@ts-(?:expect-error|ignore|nocheck)|(?:oxlint|eslint)-disable|(?:oxfmt|prettier|fallow)-ignore|@effect-diagnostics)/.test(
          line,
        ),
      )
      .map((line) => ({ file, directive: line.trim() })),
  );
}
export function compare(actual: ReturnType<typeof inspect>, input: unknown) {
  const allowed = S.decodeUnknownSync(register)(input);
  const pending = actual.slice();
  for (const exception of allowed) {
    const i = pending.findIndex(
      (x) => x.file === exception.file && x.directive === exception.directive,
    );
    if (i < 0) throw new Error("Obsolete exception " + exception.file + " " + exception.directive);
    pending.splice(i, 1);
  }
  if (pending.length) throw new Error("Unregistered exception " + JSON.stringify(pending));
}
