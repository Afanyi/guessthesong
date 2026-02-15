# Always reread the file after a prompt

You must keep important changes the user did in the mean time

# use `yarn`, not `npm`

# Use apiRequest for API requests

Do not wrap it in try catch for error handling or to set in-progress variables, it does it automatically via the `setInProgress` parameter.

```ts
await apiRequest<MyEndpointRequest, MyEndpointResponse>(
    "/endpoint/path/here",
    "POST",
    {
        payload: { ... },
        setInProgress,
    }
);
```

# Standardize API request and response types in dto

dto:

```ts
export const MyEndpointRequest = z.object({ foo: z.string() });
export type MyEndpointRequest = z.infer<typeof MyEndpointRequest>;
export const MyEndpointResponse = z.object({ bar: z.string() });
export type MyEndpointResponse = z.infer<typeof MyEndpointResponse>;
```

frontend/backend:

```ts
import type { MyEndpointRequest, MyEndpointResponse } from "@guessthesong/dto";
```

# Return HTTP errors from backend routes by value

Don't create new error types, insteaad, use TypeScript to return a conditional error value.

```ts
export async function myEndpoint(
    options: MyEndpointRequest
): Promise<MyEndpointResponse | { statusCode: number; message: string }> {}
```

# Button tooltips for frontend error validation

Check errors dynamically and disable the submission button on errors with a tooltip. The error messages should be constructive, not descriptive. Adhere exactly to the following example:

```tsx
const whyCantSubmit = [
    fooIsMissing && "Please add foo",
    barIsWrong && "Please fix bar",
    submitInProgress && "Wait until submission is done",
].filter(Boolean);
const submit = async () => {};

// ...

<Tooltipped text={whyCantSubmit.join("\n")}>
    <Button type="button" onClick={submit} disabled={whyCantSubmit.length > 0}>
        Submit
    </Button>
</Tooltipped>;
```

Do NOT use `setError` or similar.

# Rebuild database after changing schema

`docker compose down -v db && docker compose up -d db && sleep 3 && yarn workspace @guessthesong/backend db:push`

Use push over generate/migrate because we don't yet have a production database and migrations are overkill

# Let Express convert exceptions to 500

Do NOT write a manual try-catch

# Use few temporary variables

BAD:

```ts
const foo = options.provider.getFoo();
const bar = foo.toBar();
return bar.something();
```

GOOD:

```ts
return options.provider.getFoo().toBar().something();
```

# Check your changes

Always run `./check.sh` to catch mistakes before finishing a task
