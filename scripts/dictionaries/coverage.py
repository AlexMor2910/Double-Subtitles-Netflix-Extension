"""Fixed everyday vocabulary, independent of the downloader and M12.1 cases."""
from collections import Counter, defaultdict
from pathlib import Path
import json
from prepare import GRAMMAR

held = {
    "de": "ich du wir das und heute morgen Wasser Brot Hund Zeit Frage Schule Stadt Freundin Buch geht lerne wirkte spielen schlafen Häuser komme macht weiß sehen war bin bist sind",
    "es": "yo tú nosotros el y hoy mañana agua pan perro tiempo pregunta escuela ciudad amiga libro va trabajo juega dormir quiero tengo como sabes vemos era soy eres somos gracias",
    "en": "I you we the and today tomorrow water bread dog time question school city friend book goes works plays sleep want have eat know watch was am are is thanks"
}


# Frozen after the pilot inputs were pinned. Include explicit negative controls.
held["de"] += " Ich Hundes hund Bücher Bücherregal Ähre Ahre zzzunbelegt"
held["es"] += " Yo tu Mañana manana árboles murciélago vino zzzausente"
held["en"] += " Water Time lead leaves quiver quivers ran zzzabsent"

for code, words in held.items():
    for suffix in ["", "-pilot"]:
        index = defaultdict(list)
        with Path(f"work/{code}{suffix}.dict").open("rb") as stream:
            stream.seek(int(stream.read(8)) + 72)
            for line in stream:
                entry = json.loads(line)
                index[entry["key"]].append((entry, None))
                for form in entry["forms"]:
                    index[form["key"]].append((entry, form))
        results = Counter()
        for word in words.split():
            matches = index[word]
            flags = {"total"}
            candidates = {}
            if not matches:
                flags.add("missing")
            for e, form in matches:
                flags.add("exact" if form is None else form["kind"])
                if set((form or e)["tags"]) & GRAMMAR:
                    flags.add("grammar")
                if e["lexical"]:
                    candidates[e["id"]] = e
                if form:
                    continue
                for sense in e["senses"]:
                    if set(sense["tags"]) & GRAMMAR:
                        flags.add("grammar")
                    for link in sense["links"]:
                        targets = [t for t, f in index[link["key"]] if not f and t["lexical"] and t["pos"] == e["pos"]]
                        flags.add("resolved" if targets else "unresolved")
                        candidates.update({t["id"]: t for t in targets})
            if candidates:
                flags.add("lexical")
            if flags & {"resolved", "inflection"}:
                flags.add("related")
            if len(candidates) > 1:
                flags.add("multiple")
            if any(s["definitions"] for e in candidates.values() for s in e["senses"]):
                flags.add("defined")
            results.update(flags)
        print(code+suffix, results)
