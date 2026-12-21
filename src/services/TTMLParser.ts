import type { SubtitleCue, SubtitleTrack } from "../types/subtitles";

export const TTML_NS = "http://www.w3.org/ns/ttml";
const TTP_NS = "http://www.w3.org/ns/ttml#parameter";
export const XML_NS = "http://www.w3.org/XML/1998/namespace";
const PARSER_ERROR_NS = "http://www.mozilla.org/newlayout/xml/parsererror.xml";

export const maxLocalBytes = 8 * 1024 * 1024

let nextTrackId = 0;

function parseTicks(value: string): number {
    if (!/^\d+(?:\.\d+)?t$/.test(value)) {
        throw new Error("Unsupported timestamp");
    }

    const ticks = Number(value.slice(0, -1));
    if (!Number.isFinite(ticks)) {
        throw new Error("Invalid timestamp");
    }
    return ticks;
}

function extractText(node: Node, depth = 0): string {
    if (depth > 64) throw new Error("Subtitle nesting limit exceeded");
    if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE) {
        return node.textContent ?? "";
    }

    if (!(node instanceof Element) || node.namespaceURI !== TTML_NS) {
        return "";
    }

    if (node.localName === "br") {
        return "\n";
    }

    return Array.from(node.childNodes).map(child => extractText(child, depth + 1)).join("");
}

export function parseTTMLRoot(xml: string): Element {
    if (xml.length > maxLocalBytes || /<!DOCTYPE/i.test(xml)) throw new Error("Unsupported TTML size or document type");
    const document = new DOMParser().parseFromString(xml, "application/xml");

    if (document.getElementsByTagNameNS(PARSER_ERROR_NS, "parsererror").length) {
        throw new Error("Invalid TTML document");
    }

    const root = document.documentElement;

    if (root.localName !== "tt" || root.namespaceURI !== TTML_NS) {
        throw new Error("Invalid TTML root element");
    }
    return root;
}

export function parseTTML(xml: string): SubtitleTrack {
    const root = parseTTMLRoot(xml);
    const tickRateValue = root.getAttributeNS(TTP_NS, "tickRate")?.trim() ?? "";
    const tickRate = Number(tickRateValue);
    if (!/^\d+$/.test(tickRateValue) || !Number.isSafeInteger(tickRate) || tickRate <= 0) {
        throw new Error("Invalid or missing tick rate");
    }

    const languageCode = root.getAttributeNS(XML_NS, "lang") || "und";

    const body = Array.from(root.children).find(child => child.namespaceURI === TTML_NS && child.localName === "body");
    const paragraphs = body?.getElementsByTagNameNS(TTML_NS, "p") ?? [];
    if (paragraphs.length > 50000) throw new Error("Too many subtitle cues");
    const elements = Array.from(paragraphs);
    const cues: SubtitleCue[] = elements.map((element, index) => {
        const startTicks = parseTicks(element.getAttribute("begin")?.trim() ?? "");
        const end = element.getAttribute("end");
        const duration = element.getAttribute("dur");
        const endTicks = Math.min(
            end === null ? Infinity : parseTicks(end.trim()),
            duration === null ? Infinity : startTicks + parseTicks(duration.trim())
        );
        const startTime = startTicks / tickRate;
        const endTime = endTicks / tickRate;
        if (!Number.isFinite(endTime) || startTime >= endTime) {
            throw new Error("Invalid subtitle cue duration");
        }
        if (element.getElementsByTagNameNS(TTML_NS, "p").length) throw new Error("Nested subtitle cues");
        return {
            id: element.getAttributeNS(XML_NS, "id") ?? `cue-${index}`,
            startTime,
            endTime,
            text: extractText(element)
        };
    });

    return {
        id: `track-${++nextTrackId}`,
        languageCode,
        cues: cues.sort((a, b) => a.startTime - b.startTime)
    };
}
