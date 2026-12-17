# Youth programme application validator

One dependency-free function, `validate(input, today)`, returning `{ ok, errors, values }`. Run the tests with `node --test` (Node 18 or later).

The form is an example youth programme application. The 18–35 age range and the option lists are assumptions; change them to match the real programme.

## Rules

Text is trimmed and Unicode-normalised.

| Field | Required | Format and characters | Length or range |
|---|---|---|---|
| firstName | Yes | Starts with a letter; letters in any script, accent marks, spaces, `-`, `'`, `’`, `ʼ`, `.` | 1–100 |
| middleName | No | Same as firstName | up to 100 |
| surname | No (some people use one name) | Same as firstName | up to 100 |
| email | Yes | `local@domain.tld`, no spaces or doubled dots | local 1–64, total up to 254 |
| phone | Yes | Nigerian mobile as `0…`, `234…`, `+234…` or `00234…`, starting 7, 8 or 9 after the prefix; or a foreign number with `+` and country code. Spaces, hyphens, dots and brackets are ignored | Nigerian: 10 digits after +234; foreign: 8–15 digits |
| dateOfBirth | Yes | `YYYY-MM-DD`, a real date | age 18–35, by Nigerian date |
| state | Yes | 36 states or FCT; "Abuja", "Nassarawa" and a "State" suffix accepted | |
| education | Yes | `secondary`, `ond-nce`, `hnd-bachelors`, `postgraduate`, `other` | |
| gender | No | `female`, `male`, `prefer-not-to-say` | |
| motivation | Yes | Any text | 50–1000 characters |
| consent | Yes | Boolean `true` | |

Phones are stored as `+234XXXXXXXXXX`.

## Limits

- Validation checks format only. It cannot tell whether an email or number exists; confirm with a link or one-time code.
- Nigerian landlines are rejected because the form asks for a mobile number.
- Names containing digits or other symbols are rejected. Offer applicants a support contact for any name the form refuses.
- Run this on the server, and escape values when displaying them.
