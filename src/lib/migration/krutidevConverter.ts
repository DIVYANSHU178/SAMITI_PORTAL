/**
 * Comprehensive Krutidev 010 to Unicode Conversion Engine.
 * Programmatically decodes legacy font encoding to proper Hindi Unicode.
 */

export const krutidevToUnicode = (text: string): string => {
    if (!text || typeof text !== 'string') return text;
    
    let unicode = text;

    // 1. Comprehensive Krutidev Mapping Table
    const map: [string, string][] = [
        ["ñ", "रु"], ["Q+Z", "त्त"], ["sas", "ो"], ["aa", "ा"], [")Z", "ो"], ["ZZ", "्र"],
        ["¡", "ी"], ["£", "़"], ["¤", "ा"], ["¥", "ो"], ["¦", "ौ"], ["§", "ु"], ["¨", "ु"], ["ª", "ु"],
        ["R", "ृ"], ["S", "े"], ["T", "ै"], ["U", "ो"], ["V", "ौ"],

        ["vks", "ओ"], ["vkS", "औ"], ["vk", "आ"], ["v", "अ"], ["b±", "ईं"], ["Ã", "ई"], ["bZ", "ई"], 
        ["b", "इ"], ["m", "उ"], ["Å", "ऊ"], [",s", "ऐ"], [",", "ए"], ["_", "अं"], ["ô", "ऑ"], 
        
        // Consonants
        ["d", "क"], ["D", "क"], ["[k", "ख"], ["[", "ख"], ["x", "ग"], ["X", "ग"], ["?k", "घ"], ["?", "घ"], ["³", "ङ"], 
        ["pkS", "चौ"], ["p", "च"], ["P", "च"], ["N", "छ"], ["t", "ज"], ["T", "ज"], [">", "झ"], ["÷", "झ"], ["¥", "ञ"], 
        ["V", "ट"], ["B", "ठ"], ["M", "ड"], ["<", "ढ"], [".", "ण"], ["r", "त"], ["R", "त"], ["Fk", "थ"], ["F", "थ"], 
        ["n", "द"], ["/k", "ध"], ["/", "ध"], ["u", "न"], ["U", "न"], ["i", "प"], ["I", "प"], ["Q", "फ"], ["Q", "फ"], 
        ["c", "ब"], ["C", "ब"], ["Hk", "भ"], ["H", "भ"], ["e", "म"], ["E", "म"], ["y", "य"], ["Y", "य"], ["j", "र"], 
        ["y", "ल"], ["Y", "ल"], ["o", "व"], ["O", "व"], ["'k", "श"], ["'", "श"], ["\"k", "ष"], ["\"", "ष"], ["l", "स"], ["L", "स"], ["g", "ह"], ["G", "ह"], 
        ["{k", "क्ष"], ["{", "क्ष"], ["=", "त्र"], ["«", "त्र"], ["K", "ज्ञ"], ["J", "श"],

        // Matras & Symbols
        ["k", "ा"], ["h", "ी"], ["q", "ु"], ["w", "ू"], ["s", "े"], ["S", "ै"], ["ks", "ो"], ["kS", "ौ"], ["'", "ु"], ["\"", "ू"], ["`", "ृ"], ["a", "ं"], ["% ", "ः"], ["=", "़"], ["+", "़"], ["f", "ि"], ["z", "्र"], ["Z", "र्"], ["ेा", "ो"], ["ुा", "ो"],
        
        // Special combined glyphs
        ["Hkk", "भा"], ["Xk", "गा"], ["Dk", "का"], ["Pk", "चा"], ["Tk", "जा"], ["Rk", "ता"], ["Uk", "ना"], ["Ik", "पा"], ["Qk", "फा"], ["Ck", "बा"], ["Ek", "मा"], ["Yk", "या"], ["Ok", "वा"], ["Lk", "सा"], ["Gk", "हा"]
    ];

    // Multi-pass conversion
    map.forEach(([k, u]) => {
        unicode = unicode.split(k).join(u);
    });

    /**
     * ADVANCED MATRA REORDERING
     * In Krutidev, the 'i' matra (ि) is typed BEFORE the consonant. 
     * In Unicode, it must be stored AFTER the consonant.
     */
    
    // Pass 1: Handle standalone characters with 'i' matra
    unicode = unicode.replace(/ि([क-ज्ञ])([्])?([क-ज्ञ])?/g, (match, c1, h, c2) => {
        if (h && c2) return c1 + h + c2 + "ि";
        return c1 + "ि";
    });

    /**
     * ADVANCED REPH REORDERING
     * In Krutidev, the 'reph' (र्) glyph 'Z' is typed AFTER the character.
     * In Unicode, it must stay but often needs to be normalized before certain matras.
     */
    unicode = unicode.replace(/([क-ज्ञ])([ािीुूेैोौ]*)र्/g, "र्$1$2");

    // Pass 2: Cleanup any residual formatting
    unicode = unicode.replace(/([क-ज्ञ])ि/g, "$1ि");
    
    return unicode;
};
