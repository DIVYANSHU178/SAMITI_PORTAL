/**
 * Enhanced Phonetic Transliteration Engine: Hindi Unicode -> English
 * Handles complex phonetic nuances like vowel suppression at word endings.
 */

const charMap: { [key: string]: string } = {
    // Vowels
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
    // Consonants
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
    'क्ष': 'ksh', 'त्र': 'tra', 'ज्ञ': 'gya',
    // Matras
    'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ः': 'h', '़': '', '्': ''
};

/**
 * Phonetically transliterates Hindi Unicode text to English.
 * Implements rule-based vowel handling (Schwa deletion).
 */
export const transliterate = (text: string, to: 'hi' | 'en' = 'en'): string => {
    if (!text || to !== 'en') return text;

    const words = text.split(/\s+/);
    
    const transliteratedWords = words.map(word => {
        let result = '';
        for (let i = 0; i < word.length; i++) {
            const char = word[i];
            const nextChar = word[i + 1];
            const prevChar = word[i - 1];

            let en = charMap[char] || char;

            // SCHWA DELETION RULES (The 'a' sound)
            // 1. If it's a consonant and NOT followed by a matra or halant
            const isConsonant = 'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहक्षत्रज्ञ'.includes(char);
            const nextIsMatra = nextChar && 'ािीुूृेैोौ्ंः'.includes(nextChar);
            
            if (isConsonant && !nextIsMatra) {
                // Rule: Don't add 'a' at the end of the word (unless it's a very short word)
                const isEndOfWord = (i === word.length - 1);
                if (!isEndOfWord || word.length < 3) {
                    en += 'a';
                }
            }

            // CLEANUP PHONETICS
            // Avoid double 'aa' if followed by 'a' matra
            if (char === 'ा' && result.endsWith('a')) {
                en = ''; 
            }

            result += en;
        }

        // Final word cleanup (Capitalize)
        return result.charAt(0).toUpperCase() + result.slice(1).toLowerCase();
    });

    return transliteratedWords.join(' ');
};
