import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeResumeUpdate } from "../controllers/resumeController.js";
import { sanitizeParsedResume } from "../controllers/aiController.js";
import { normalizeOrigin, parseAllowedOrigins } from "../configs/cors.js";

test("accepts supported top-level resume fields", () => {
  assert.deepEqual(
    sanitizeResumeUpdate({ title: "Engineer Resume", public: true, userId: "attacker", $set: { public: false } }),
    { title: "Engineer Resume", public: true }
  );
});

test("filters unsupported nested personal information fields", () => {
  assert.deepEqual(
    sanitizeResumeUpdate({
      personal_info: {
        full_name: "Aparna Singh",
        email: "aparna@example.com",
        userId: "attacker",
        password: "not-allowed"
      }
    }),
    { personal_info: { full_name: "Aparna Singh", email: "aparna@example.com" } }
  );
});

test("filters unsupported fields from experience entries", () => {
  assert.deepEqual(
    sanitizeResumeUpdate({
      experience: [{ company: "Example Ltd", position: "Developer", userId: "attacker" }]
    }),
    { experience: [{ company: "Example Ltd", position: "Developer" }] }
  );
});

test("rejects non-object payloads", () => {
  assert.throws(() => sanitizeResumeUpdate(null), /JSON object/);
  assert.throws(() => sanitizeResumeUpdate([]), /JSON object/);
});

test("rejects malformed nested collections", () => {
  assert.throws(() => sanitizeResumeUpdate({ experience: "not-an-array" }), /must be an array/);
  assert.throws(() => sanitizeResumeUpdate({ experience: [null] }), /must be an object/);
});

test("sanitizes AI-parsed resume payloads against strict schema rules", () => {
  const sanitized = sanitizeParsedResume({
    professional_summary: "  Experienced engineer  ",
    skills: ["React", "", "  ", 42, "Node.js"],
    personal_info: {
      full_name: "Alex Smith",
      email: "alex@example.com",
      extra_field: "ignored",
    },
    experience: [
      {
        company: "Acme Corp",
        position: "Developer",
        start_date: "2023-01",
        end_date: "Present",
        highlights: ["should be stripped"],
      },
    ],
    project: [{ name: "Demo", type: "Web", url: "https://example.com" }],
    education: [{ institution: "State Univ", degree: "B.S.", year: "2022" }],
  });

  assert.equal(sanitized.professional_summary, "Experienced engineer");
  assert.deepEqual(sanitized.skills, ["React", "Node.js"]);
  assert.deepEqual(sanitized.personal_info, {
    full_name: "Alex Smith",
    profession: "",
    email: "alex@example.com",
    phone: "",
    location: "",
    linkedin: "",
    website: "",
  });
  assert.deepEqual(sanitized.experience, [
    {
      company: "Acme Corp",
      position: "Developer",
      start_date: "2023-01",
      end_date: "",
      description: "",
      is_current: true,
    },
  ]);
  assert.deepEqual(sanitized.project, [{ name: "Demo", type: "Web", description: "" }]);
  assert.deepEqual(sanitized.education, [
    { institution: "State Univ", degree: "B.S.", field: "", gpa: "", graduation_date: "" },
  ]);
});

test("normalizes CLIENT_URL origins with trailing slashes or quotes", () => {
  assert.equal(
    normalizeOrigin(" 'https://resume-builder-client-hspy.onrender.com/' "),
    "https://resume-builder-client-hspy.onrender.com"
  );
  assert.deepEqual(
    parseAllowedOrigins("https://resume-builder-client-hspy.onrender.com/, http://localhost:5173/"),
    [
      "https://resume-builder-client-hspy.onrender.com",
      "http://localhost:5173",
    ]
  );
});
