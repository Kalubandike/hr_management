import {
  CheckCircleFill,
  ExclamationTriangleFill,
  XCircleFill,
} from "react-bootstrap-icons";

// =============================
// Générer les trigrammes d'une chaîne
// =============================
const getTrigrams = (str: string): Set<string> => {
  // Normalisation : majuscules, suppression ponctuation, padding espaces
  const normalized = `  ${str.toUpperCase().replace(/[^A-Z0-9]/g, "")}  `;
  const trigrams = new Set<string>();
  for (let i = 0; i < normalized.length - 2; i++) {
    trigrams.add(normalized.substring(i, i + 3));
  }
  return trigrams;
};

// =============================
// Similarité style PostgreSQL Trigram
// =============================
export const trigramSimilarity = (
  a: string | number | null | undefined,
  b: string | number | null | undefined
): number => {
  if (a == null || b == null) return 0;

  // Force en string et normalise
  const strA = String(a).trim().toUpperCase();
  const strB = String(b).trim().toUpperCase();

  if (strA.length === 0 || strB.length === 0) return 0;

  // Cas exact
  if (strA === strB) return 1;

  const trigramsA = getTrigrams(strA);
  const trigramsB = getTrigrams(strB);

  // Intersection et union pondérée
  const intersection = new Set([...trigramsA].filter(x => trigramsB.has(x)));
  const unionSize = trigramsA.size + trigramsB.size;

  if (unionSize === 0) return 0;

  return (2 * intersection.size) / unionSize;
};

// =============================
// Fonction qui retourne l’icône + le pourcentage
// =============================
export const renderSimilarity = (
  value1: string | null | undefined,
  value2: string | null | undefined
) => {
  const score = trigramSimilarity(value1, value2);
  const percent = Math.round(score * 100);

  if (percent === 100) {
    return (
      <div className="flex items-center gap-1" title="Identiques">
        <CheckCircleFill size={13} className="text-green-600" />
        <span className="text-green-700 text-xs">{percent}%</span>
      </div>
    );
  }

  if (percent >= 50) {
    return (
      <div className="flex items-center gap-1" title="Similaires">
        <ExclamationTriangleFill size={13} className="text-yellow-600" />
        <span className="text-yellow-700 text-xs">{percent}%</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1" title="Différents">
      <XCircleFill size={13} className="text-red-600" />
      <span className="text-red-700 text-xs">{percent}%</span>
    </div>
  );
};

export const percentSimilarity = (
  value1: string | null | undefined,
  value2: string | null | undefined
): number => {
  const score = trigramSimilarity(value1, value2);
  return Math.round(score * 100);
};