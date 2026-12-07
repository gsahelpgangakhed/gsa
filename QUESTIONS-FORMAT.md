# questions.json format (Rankholder)

Put ONE file named `questions.json` in the main folder of the website. It is a list of MCQs.
Replace the sample file with your own. 8,000 to 10,000 questions (about 3 to 5 MB) is fine.
The file loads only when a student opens a quiz.

```json
[
  {
    "c": "12",
    "s": "Biology",
    "ch": "Molecular basis of inheritance",
    "q": "DNA replication is described as:",
    "o": ["Conservative", "Semiconservative", "Dispersive", "Random"],
    "a": 1,
    "e": "Each new DNA molecule has one old strand and one new strand."
  }
]
```

| Key | Meaning |
|-----|---------|
| `c` | Class: `"8"`, `"9"`, `"10"`, `"11"`, `"12"`, or `"cet"` for questions made only for MHT-CET |
| `s` | Subject. Class 8, 9, 10: `Science`, `Mathematics`. Class 11, 12: `Physics`, `Chemistry`, `Mathematics`, `Biology`. Spell it exactly like this |
| `ch` | Chapter name (optional) |
| `q` | The question text (plain text) |
| `o` | The options, 2 to 4 of them. The site shuffles their order for every student |
| `a` | Position of the correct option in `o`, counting from 0 (first option is 0) |
| `e` | Short explanation (optional) |

Rules:
- Write maths and chemistry with plain Unicode: H₂O, x², √, ≤. HTML tags are not supported.
- Class 11 and 12 quizzes: 200 MCQs per session, new questions every time (questions the student has not seen come first on that phone).
- Class 8, 9, 10 quizzes: 10 MCQs per session.
- MHT-CET mock test: 100 MCQs, Biology 50, Physics 25, Chemistry 25, 2 marks each. It does NOT use this file. It uses its own file, `mcq-cet.json` (see below).
- Duplicate questions are skipped automatically.
- Upload from the phone: GitHub, open the repository, Add file, Upload files, choose `questions.json`, Commit. Then the site updates.

## mcq-cet.json (MHT-CET mock test only)

A second file in the main folder, same format as above, used only by the MHT-CET mock test. `c` is not needed.
Use only these three subjects, spelled exactly: `Biology`, `Physics`, `Chemistry`. There is no Mathematics in the PCB mock, and other subjects are ignored.

```json
[
  { "s": "Biology", "ch": "Genetics", "q": "The codon AUG codes for which amino acid?",
    "o": ["Methionine", "Serine", "Glycine", "Leucine"], "a": 0, "e": "AUG is the start codon." }
]
```

Each test picks 50 Biology, 25 Physics and 25 Chemistry questions at random, shuffles them, and shows new ones first.
Put at least a few hundred of each subject so students do not see repeats. 8,000 to 10,000 in total is fine.
Check the file before uploading: `node scripts/check-mcq.js mcq-cet.json`
