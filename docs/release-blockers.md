# Personal release decisions

|ID|Owner and action|State|
|---|---|---|
|P1|Owner confirms authority and GPL-3.0-only for original code|PENDING USER DECISION|
|P2|Owner chooses and approves 0.1.1 or 1.0.0, then maintainer aligns package, root lock metadata, generated manifests and ZIP validation and repeats builds|PENDING USER DECISION|
|P3|Owner checks [identity, persistence and offline use](milestone-16-acceptance.md) on intended target|PENDING USER VERIFICATION|
|P4|Owner reviews profile loss, local resource limits, dependency and trusted-source residual risks and authorizes any further Git changes separately. Existing M16 checkpoint is db45890|PENDING USER DECISION|
|P5|Maintainer verified targeted esbuild patch and both audit modes|PASS|

## Historical register · 2026-12-21

R01–R09 and all distribution aspects of R10–R13 are **OUT OF SCOPE** for this personal release. The table records prior decisions only. P1–P5 supersede local aspects, including the former R12 advisory. Continue observing source terms and platform limits. No authorization inferred.

Severity here measures release impact. Security finding severity is tracked separately. Local test availability does not waive a gate.

|ID|Category / severity|Target|Evidence and issue|Required resolution|Owner|Status|
|---|---|---|---|---|---|---|
|R01|Platform / critical|Netflix experiment|[Terms and technical limits](release-compliance.md), no documented platform authorization|Obtain appropriate written permissions for access, automated processing, overlay, content rights, distribution and intended commercial scope or keep excluded|Owner and qualified counsel|BLOCKED|
|R02|Dictionary / high|Any pack, extract or hosted download|Kaikki exports lack a full page-specific exception and attribution audit|Document source rights, revisions, attribution, adaptation, applicable share-alike and database compliance|Data owner and counsel|BLOCKED|
|R03|Frequency corpus / high|Ranked packs and published target data|FrequencyWords states CC BY-SA but OPUS and original subtitle rights remain uncertain|Confirm upstream chain, territorial database rights, reuse and required credits for derived counts, selection and rankings|Data owner and counsel|BLOCKED|
|R04|Software rights / high|Any public repository or binary|No project license found, third-party notices cover only selected components|Confirm ownership and contributor authority, choose terms, review final bundled notices and historical media rights|Owner and counsel|PENDING USER DECISION|
|R05|Product viability / high|Both stores|Only local test-page support, separately acquired dictionaries and local server dependency|Decide intended audience and independently testable legitimate distribution target. Confirm store eligibility without expanding current permissions|Owner|BLOCKED|
|R06|Naming and IP / high|All public listings|Temporary name, experimental manifest and repository use third-party terminology, starter artwork|Clear product name, marks, descriptions and original artwork. Avoid affiliation claims|Owner and counsel|PENDING USER DECISION|
|R07|Privacy and security contact / high|Both stores|[Draft](privacy-policy-draft.md) lacks publisher, contact, date and URL|Approve data inventory, disclosures, retention, consent, contact channel and published policy URL|Owner and privacy reviewer|BLOCKED|
|R08|Accounts and submission / high|Chrome and Edge|Account, verification and agreement status not established|Owner verifies publisher accounts, fees, agreements, markets, review access and explicit submission authority|Owner|PENDING USER DECISION|
|R09|Listing / medium|Both stores|[Draft](store-listing-draft.md) only|Supply reviewed copy, icon, required images, localization and synthetic testing instructions after target approval|Owner|PENDING USER DECISION|
|R10|Version and identity / high|Updates and stores|All-zero raw version, private ZIP override only|Approve higher valid release version, signing and ID continuity plan, test in-place update before distribution|Owner and release engineer|PENDING USER DECISION|
|R11|Acceptance / high|Each candidate|No M16 browser evidence|Complete [target-specific checks](milestone-16-acceptance.md), including migration, data preservation and cold restart|User|PENDING USER VERIFICATION|
|R12|Tooling / low|Windows developers|[S5](security-review.md), esbuild 0.27.7 dev server|Keep its server unused, assess a targeted compatible fixed release and rerun dependency checks before enabling|Maintainer|OPEN, not runtime-blocking|
|R13|Checkpoint / high|All external distribution|Local history ahead of origin and uncommitted M16 work|Approve staged file list, audit earlier assets and provenance, review diff, authorize commit separately and reproduce from clean pinned checkout|Owner and maintainer|PENDING USER DECISION|
|R14|Recovery / medium|Profile updates|No backup or downgrade support|Approve data-loss messaging and update safety testing. Decide separately if future backup is required|Owner|PENDING USER DECISION|
|R15|Distribution authorization / critical|All public targets|No publication authorization|Resolve applicable gates, recheck policies, obtain written owner approval for the exact build and distribution channel|Owner|BLOCKED|
