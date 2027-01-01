import type { MushroomPhoto } from './types';

/**
 * One openly licensed photo per mushroom, from iNaturalist (credits in docs/CREDITS.md).
 * Files live in `public/mushrooms/<id>.jpg`: 500 px, metadata (including location) stripped.
 */
export const mushroomPhotos: Readonly<Record<string, MushroomPhoto>> = {
  'agaricus-campestris': { author: 'Kevin Speray', license: 'CC BY 4.0', observation: 53201854 },
  'agaricus-xanthodermus': { author: 'Anisha Kumra', license: 'CC BY 4.0', observation: 87794170 },
  'amanita-bisporigera': {
    author: 'Alan Rockefeller',
    license: 'CC BY 4.0',
    observation: 178768388,
  },
  'amanita-muscaria': { author: 'Johan Adler', license: 'CC BY 4.0', observation: 242423358 },
  'amanita-pantherina': { author: 'Liubov Ilminska', license: 'CC0', observation: 121146645 },
  'amanita-phalloides': { author: 'Sofia Zvolanek', license: 'CC BY 4.0', observation: 221717534 },
  'calvatia-gigantea': { author: 'sofi v', license: 'CC BY 4.0', observation: 400901506 },
  'clitocybe-dealbata': { author: 'Sigrid Jakob', license: 'CC0', observation: 57124250 },
  'cantharellus-cibarius': { author: 'Piermario Maculan', license: 'CC0', observation: 241726630 },
  'chlorophyllum-molybdites': { author: 'txaggie90', license: 'CC BY 4.0', observation: 27947453 },
  'flammulina-velutipes': { author: 'Caroline Edwards', license: 'CC0', observation: 169114137 },
  'galerina-marginata': { author: 'victor laborde', license: 'CC BY 4.0', observation: 342568493 },
  'gyromitra-esculenta': { author: 'Christian Kahle', license: 'CC0', observation: 22103341 },
  'hypholoma-fasciculare': {
    author: 'Michel Langeveld',
    license: 'CC BY 4.0',
    observation: 104726384,
  },
  'lycoperdon-perlatum': { author: 'Michael Nerrie', license: 'CC BY 4.0', observation: 255872820 },
  'macrolepiota-procera': { author: 'Kostas Zontanos', license: 'CC BY 4.0', observation: 8388707 },
  'morchella-americana': {
    author: 'Alan Rockefeller',
    license: 'CC BY 4.0',
    observation: 117214747,
  },
  'omphalotus-illudens': { author: 'Rorey', license: 'CC BY 4.0', observation: 325426059 },
  'omphalotus-olivascens': { author: 'Pen37fd', license: 'CC0', observation: 193970609 },
  'scleroderma-citrinum': { author: 'Beth Ace', license: 'CC BY 4.0', observation: 10259135 },
  'marasmius-oreades': { author: 'Peter de Lange', license: 'CC0', observation: 3009505 },
};
