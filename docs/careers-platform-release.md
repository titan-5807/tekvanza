# Careers platform release review

## Scope

The Careers page presents technical specialties as examples, with no confirmed vacancies or promised engagements. Specialty links carry a local reminder to the application section. They do not prefill or transmit data to Tally.

The existing English and Arabic Tally embeds, direct links, responsive sizing, email alternative and recoverable application backup remain in place. Only the selected language's embed is visible. No CV is stored in the repository. The website does not assert that email was delivered.

## Provider field audit

Both published forms were inspected without submitting. Both show name, email, mobile, city/location, preferred position, experience, LinkedIn, a free-text introduction or cover letter, CV upload and privacy consent.

The following requested fields were not visible in either published form.

- Cooperation type
- Technical skills
- Certifications
- Availability
- Portfolio URL as an alternative to LinkedIn

The existing position and experience fields cover preferred position and experience level in substance. The introduction or cover letter can carry notes, but a separately labeled additional-notes field was not visible. Confirm whether a dedicated notes field is required.

## Required Tally configuration

For both forms, add equivalent localized fields for cooperation type, technical skills, certifications, availability, portfolio URL and additional notes if a separate field is wanted. Offer full-time, part-time, freelance, project-based and long-term technical cooperation as choices. Mark optional fields clearly. Keep CV upload and privacy consent required. Verify PDF/DOCX only and the 5 MB limit in the provider settings and on the server.

Confirm server-side file validation, access controls, retention and deletion policy, spam protection and duplicate handling with the provider. Verify any scanning capability before making claims about it. Restrict access to applicant files to authorized recruitment staff. Review the privacy policy and provider processing terms with the owner before release.

Arabic submissions were previously reported as recorded in the dashboard without email notifications. Keep the Arabic form available and assign an authorized owner to monitor its dashboard manually at an agreed frequency, reconcile submissions and record coverage until delivery is verified. Compare notification settings and delivery logs with the working English form. Do not assume notification delivery works. Verify the destination and delivery with a separately authorized controlled test.

## Review and rollback

No provider settings are changed by this website work. If the page needs to be rolled back after an approved deployment, restore the previous approved site version and preserve all existing Tally submissions. Confirm both language links and dashboard access after rollback.

## Pull request draft

Title: Careers platform for bilingual technical collaboration

Summary: Introduce a responsive Careers experience with specialty cards, cooperation options, application steps and accessible FAQs. Preserve the existing bilingual Tally embeds and Sales integration. Document provider field gaps, privacy checks and Arabic notification monitoring.

Validation: See the final review report for browser and automated test results. No real applications or Sales inquiries are submitted during testing.
