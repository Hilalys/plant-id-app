/**
 * The eleven categories from Figma's `Search (Categories)` and Hilal's covers,
 * in her order. Plant categories list plants by id; Diseases and
 * Mushrooms are filled from the leaf problems the Diagnose model knows and the
 * mushrooms the mushroom model knows. A plant can be in several categories.
 */

export type CategoryKind = 'plants' | 'diseases' | 'mushrooms';

interface CategoryBase {
  /** Address slug, `/categories/<id>`, and the cover's file name. */
  readonly id: string;
  readonly name: string;
  /** One line under the name on the category screen. */
  readonly description: string;
  /**
   * Categories that sound like food carry the plain line "Never eat a plant or
   * mushroom based on this app." Nothing ever says safe to eat.
   */
  readonly eatWarning: boolean;
}

export type Category =
  | (CategoryBase & { readonly kind: 'plants'; readonly plantIds: readonly string[] })
  | (CategoryBase & { readonly kind: 'diseases' | 'mushrooms' });

/** Herbs grown in kitchen gardens: in Herbs and in Edible Plants. Lavender is in Herbs only. */
const KITCHEN_HERBS = [
  'ocimum-basilicum',
  'mentha-spicata',
  'salvia-rosmarinus',
  'thymus-vulgaris',
  'petroselinum-crispum',
  'salvia-officinalis',
  'origanum-vulgare',
  'origanum-majorana',
  'coriandrum-sativum',
  'anethum-graveolens',
  'allium-schoenoprasum',
  'melissa-officinalis',
  'mentha-x-piperita',
  'laurus-nobilis',
  'artemisia-dracunculus',
  'cymbopogon-citratus',
  'anthriscus-cerefolium',
  'satureja-hortensis',
  'levisticum-officinale',
];

const CROPS = [
  'solanum-lycopersicum',
  'capsicum-annuum',
  'fragaria-x-ananassa',
  'citrus-x-limon',
  'cucumis-sativus',
  'lactuca-sativa',
  'solanum-melongena',
  'phaseolus-vulgaris',
  'pisum-sativum',
  'cucurbita-pepo',
  'spinacia-oleracea',
  'daucus-carota',
  'raphanus-sativus',
  'brassica-oleracea',
  'beta-vulgaris',
  'allium-cepa',
  'solanum-tuberosum',
  'rubus-idaeus',
  'vaccinium-corymbosum',
  'cucumis-melo',
];

export const categories: readonly Category[] = [
  {
    id: 'cacti-and-succulents',
    name: 'Cacti & Succulents',
    kind: 'plants',
    eatWarning: false,
    description: 'Plants that store water in thick leaves or stems, and like to dry out.',
    plantIds: [
      'aloe-vera',
      'crassula-ovata',
      'haworthiopsis-attenuata',
      'echeveria-elegans',
      'curio-rowleyanus',
      'ceropegia-woodii',
      'schlumbergera-truncata',
      'euphorbia-milii',
      'kalanchoe-blossfeldiana',
      'beaucarnea-recurvata',
      'dracaena-trifasciata',
      'hoya-kerrii',
      'echinocactus-grusonii',
      'opuntia-microdasys',
      'mammillaria-hahniana',
      'gymnocalycium-mihanovichii',
      'sempervivum-tectorum',
      'sedum-morganianum',
      'lithops-lesliei',
      'portulacaria-afra',
    ],
  },
  {
    id: 'diseases',
    name: 'Diseases',
    kind: 'diseases',
    eatWarning: false,
    description:
      'Leaf problems the Diagnose check knows, on garden crops like tomato, potato and apple.',
  },
  {
    id: 'edible-plants',
    name: 'Edible Plants',
    kind: 'plants',
    eatWarning: true,
    description: 'Herbs and crops people grow in kitchen gardens and pots.',
    plantIds: [...KITCHEN_HERBS, ...CROPS],
  },
  {
    id: 'ferns',
    name: 'Ferns',
    kind: 'plants',
    eatWarning: false,
    description: 'Soft fronds that like steady moisture and humid air.',
    plantIds: [
      'nephrolepis-exaltata',
      'asplenium-nidus',
      'adiantum-raddianum',
      'platycerium-bifurcatum',
      'davallia-fejeensis',
      'phlebodium-aureum',
      'adiantum-capillus-veneris',
      'asplenium-antiquum',
      'asplenium-bulbiferum',
      'asplenium-scolopendrium',
      'cyrtomium-falcatum',
      'dicksonia-antarctica',
      'dryopteris-carthusiana',
      'dryopteris-filix-mas',
      'nephrolepis-cordifolia',
      'pellaea-rotundifolia',
      'polypodium-vulgare',
      'polystichum-setiferum',
      'pteris-cretica',
      'pteris-ensiformis',
    ],
  },
  {
    id: 'flowering-plants',
    name: 'Flowering Plants',
    kind: 'plants',
    eatWarning: false,
    description: 'Grown for their flowers as much as their leaves.',
    plantIds: [
      'spathiphyllum-wallisii',
      'strelitzia-reginae',
      'strelitzia-nicolai',
      'nerium-oleander',
      'jasminum-polyanthum',
      'saintpaulia-ionantha',
      'kalanchoe-blossfeldiana',
      'anthurium-andraeanum',
      'cyclamen-persicum',
      'schlumbergera-truncata',
      'euphorbia-milii',
      'euphorbia-pulcherrima',
      'hoya-carnosa',
      'begonia-maculata',
      'gardenia-jasminoides',
      'hydrangea-macrophylla',
      'lavandula-angustifolia',
      'hibiscus-rosa-sinensis',
      'pelargonium-x-hortorum',
      'gerbera-jamesonii',
    ],
  },
  {
    id: 'groundcover',
    name: 'Groundcover',
    kind: 'plants',
    eatWarning: false,
    description: 'Low, spreading plants that carpet the soil or trail over the edge.',
    plantIds: [
      'soleirolia-soleirolii',
      'ajuga-reptans',
      'lysimachia-nummularia',
      'callisia-repens',
      'ficus-pumila',
      'hedera-helix',
      'fittonia-albivenis',
      'tradescantia-zebrina',
      'vinca-minor',
      'lamium-maculatum',
      'thymus-serpyllum',
      'phlox-subulata',
      'cerastium-tomentosum',
      'liriope-muscari',
      'delosperma-cooperi',
      'euonymus-fortunei',
      'trifolium-repens',
      'dichondra-micrantha',
      'campanula-poscharskyana',
      'aubrieta-deltoidea',
    ],
  },
  {
    id: 'herbs',
    name: 'Herbs',
    kind: 'plants',
    eatWarning: false,
    description: 'Fragrant, leafy plants for a sunny windowsill.',
    plantIds: [...KITCHEN_HERBS, 'lavandula-angustifolia'],
  },
  {
    id: 'mushrooms',
    name: 'Mushrooms',
    kind: 'mushrooms',
    eatWarning: true,
    description:
      'Mushrooms the mushroom scan knows, including the deadly ones it most needs to warn about.',
  },
  {
    id: 'shrubs',
    name: 'Shrubs',
    kind: 'plants',
    eatWarning: false,
    description: 'Woody, bushy plants that grow fuller with time.',
    plantIds: [
      'gardenia-jasminoides',
      'hydrangea-macrophylla',
      'codiaeum-variegatum',
      'nerium-oleander',
      'heptapleurum-arboricola',
      'euphorbia-pulcherrima',
      'euphorbia-milii',
      'salvia-rosmarinus',
      'buxus-sempervirens',
      'syringa-vulgaris',
      'buddleja-davidii',
      'hibiscus-syriacus',
      'forsythia-x-intermedia',
      'camellia-japonica',
      'rhododendron-simsii',
      'hydrangea-paniculata',
      'viburnum-tinus',
      'spiraea-japonica',
      'weigela-florida',
      'philadelphus-coronarius',
    ],
  },
  {
    id: 'trees',
    name: 'Trees',
    kind: 'plants',
    eatWarning: false,
    description: 'Trees and palms that grow a trunk and can reach the ceiling in time.',
    plantIds: [
      'ficus-lyrata',
      'ficus-elastica',
      'ficus-benjamina',
      'pachira-aquatica',
      'beaucarnea-recurvata',
      'heptapleurum-arboricola',
      'dracaena-fragrans',
      'dracaena-marginata',
      'howea-forsteriana',
      'dypsis-lutescens',
      'citrus-x-limon',
      'acer-palmatum',
      'olea-europaea',
      'araucaria-heterophylla',
      'ficus-microcarpa',
      'ginkgo-biloba',
      'magnolia-grandiflora',
      'prunus-serrulata',
      'betula-pendula',
      'lagerstroemia-indica',
    ],
  },
  {
    id: 'vegetables-and-fruits',
    name: 'Vegetables & Fruits',
    kind: 'plants',
    eatWarning: true,
    description: 'Crops for a sunny balcony, patio or vegetable bed.',
    plantIds: CROPS,
  },
];

export const EAT_WARNING = 'Never eat a plant or mushroom based on this app.';

export function getCategory(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}

/**
 * The order on the Categories screen: the frame's first six (Diseases,
 * Mushrooms, Groundcover, Edible Plants, Herbs, Flowering Plants), then the
 * rest A to Z, since the frame's lower rows weren't in the export.
 */
const SCREEN_ORDER = [
  'diseases',
  'mushrooms',
  'groundcover',
  'edible-plants',
  'herbs',
  'flowering-plants',
];

export const orderedCategories: readonly Category[] = [...categories].sort((a, b) => {
  const rank = (c: Category) => {
    const i = SCREEN_ORDER.indexOf(c.id);
    return i < 0 ? SCREEN_ORDER.length : i;
  };
  return rank(a) - rank(b) || a.name.localeCompare(b.name);
});
