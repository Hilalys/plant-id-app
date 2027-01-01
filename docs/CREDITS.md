# Credits

Third-party assets used in the app, with their licenses.

| Asset                                                                                                                                                          | Source                                                                                                       | Author                                           | License                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ | ------------------------- |
| Iris 9 plant identification model (`public/model/iris/`)                                                                                                       | [huggingface.co/brunopaiva15/iris](https://huggingface.co/brunopaiva15/iris)                                 | Bruno Paiva                                      | CC BY 4.0                 |
| Fungi species classifier (`public/model/fungi/`)                                                                                                               | [huggingface.co/mlgraham/species-classifier-fungi](https://huggingface.co/mlgraham/species-classifier-fungi) | mlgraham                                         | Apache 2.0                |
| PlantVillage leaf disease model (`public/model/plantvillage/`, converted from PyTorch to a float16 TFLite file, with its normalization and a softmax built in) | [huggingface.co/neghani/plantvillage-mobilenetv2](https://huggingface.co/neghani/plantvillage-mobilenetv2)   | neghani (IIIT-H capstone, Group 4)               | Apache 2.0                |
| LiteRT.js runtime (`@litertjs/core`, copied to `litert/` at build time)                                                                                        | [github.com/google-ai-edge/LiteRT](https://github.com/google-ai-edge/LiteRT)                                 | Google                                           | Apache 2.0                |
| Streamline Core line icons (`src/design-system/components/Icon/icons.generated.ts`, via `@iconify-json/streamline`)                                            | [streamlinehq.com](https://www.streamlinehq.com)                                                             | Streamline                                       | CC BY 4.0                 |
| Poppins font                                                                                                                                                   | [fontsource.org](https://fontsource.org/fonts/poppins)                                                       | Indian Type Foundry, The Poppins Project Authors | SIL Open Font License 1.1 |

## Hilal's images from Figma

Hilal Yildirim chose these images for the Figma design. Source: free photos from [Unsplash](https://unsplash.com), under the [Unsplash License](https://unsplash.com/license).

They are in `public/images/`: the onboarding, sign-up, Home, search, Water calculator and category pictures, the lines inside the AI Bot orb, and the blurred ferns behind the phone frame.

## Leaf-problem photos

The 26 photos in `public/images/diagnoses/`, resized to 256 px, are from the [PlantVillage dataset](https://github.com/spMohanty/PlantVillage-Dataset) by David P. Hughes, Marcel Salathé and Sharada P. Mohanty, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The same license applies to the resized copies. Each problem's page shows this credit.

## Hub photos and people

The Hub is a demo. Its people are fictional. Their profile pictures (`public/images/avatars/`) are free stock photos from Hilal's Figma design. Post and blog pictures reuse photos already credited in this file: the plant photos below (kalanchoe, monstera, geranium, basil, golden pothos, oleander) and Hilal's Water calculator picture. No new photos were added for the Hub.

## Test photos

Photos used only by the identification tests (`src/test/fixtures/photos/`), from iNaturalist. Unmodified 500 px copies, no location data. None show people.

| File                            | Observation                                                     | Author                  | License   |
| ------------------------------- | --------------------------------------------------------------- | ----------------------- | --------- |
| `aloe-vera.jpg`                 | [282091044](https://www.inaturalist.org/observations/282091044) | zebedeugalinha          | CC BY 4.0 |
| `epipremnum-aureum.jpg`         | [309283985](https://www.inaturalist.org/observations/309283985) | zebedeugalinha          | CC BY 4.0 |
| `epipremnum-aureum-unclear.jpg` | [292900726](https://www.inaturalist.org/observations/292900726) | dinomariobob            | CC0       |
| `ficus-lyrata.jpg`              | [107623485](https://www.inaturalist.org/observations/107623485) | Marc Riera              | CC BY 4.0 |
| `monstera-deliciosa.jpg`        | [359979411](https://www.inaturalist.org/observations/359979411) | zebedeugalinha          | CC BY 4.0 |
| `not-a-plant-pie.jpg`           | [68648371](https://www.inaturalist.org/observations/68648371)   | Letizia Weichgrebe      | CC BY 4.0 |
| `zamioculcas-zamiifolia.jpg`    | [14606003](https://www.inaturalist.org/observations/14606003)   | Gianni Del Bufalo bygdb | CC BY 4.0 |

## Plant photos

One photo per plant in the app (`public/plants/`), from iNaturalist observations. Resized to 500 px and recompressed, with all metadata (including location) removed. None show people.

| File                             | Observation                                                     | Author                               | License   |
| -------------------------------- | --------------------------------------------------------------- | ------------------------------------ | --------- |
| `aglaonema-commutatum.jpg`       | [396258560](https://www.inaturalist.org/observations/396258560) | River Ahlquist                       | CC BY 4.0 |
| `alocasia-macrorrhizos.jpg`      | [413831243](https://www.inaturalist.org/observations/413831243) | Viktor Strenada                      | CC BY 4.0 |
| `aloe-vera.jpg`                  | [338566670](https://www.inaturalist.org/observations/338566670) | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `anthurium-andraeanum.jpg`       | [17708189](https://www.inaturalist.org/observations/17708189)   | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `asparagus-setaceus.jpg`         | [77323370](https://www.inaturalist.org/observations/77323370)   | johnyochum                           | CC BY 4.0 |
| `aspidistra-elatior.jpg`         | [357574311](https://www.inaturalist.org/observations/357574311) | zebedeugalinha                       | CC BY 4.0 |
| `asplenium-nidus.jpg`            | [323442638](https://www.inaturalist.org/observations/323442638) | zebedeugalinha                       | CC BY 4.0 |
| `beaucarnea-recurvata.jpg`       | [190062180](https://www.inaturalist.org/observations/190062180) | Dave Richardson                      | CC BY 4.0 |
| `begonia-maculata.jpg`           | [377286598](https://www.inaturalist.org/observations/377286598) | dinomariobob                         | CC0       |
| `ceropegia-woodii.jpg`           | [319481852](https://www.inaturalist.org/observations/319481852) | zebedeugalinha                       | CC BY 4.0 |
| `chamaedorea-elegans.jpg`        | [248651497](https://www.inaturalist.org/observations/248651497) | andrew2285                           | CC0       |
| `chamaedorea-seifrizii.jpg`      | [205798234](https://www.inaturalist.org/observations/205798234) | johnyochum                           | CC BY 4.0 |
| `chlorophytum-comosum.jpg`       | [323831156](https://www.inaturalist.org/observations/323831156) | zebedeugalinha                       | CC BY 4.0 |
| `codiaeum-variegatum.jpg`        | [262345255](https://www.inaturalist.org/observations/262345255) | Roman A. Lagazyuk (Роман А. Лагазюк) | CC BY 4.0 |
| `crassula-ovata.jpg`             | [96999983](https://www.inaturalist.org/observations/96999983)   | Christiaan Viljoen                   | CC BY 4.0 |
| `curio-rowleyanus.jpg`           | [66308066](https://www.inaturalist.org/observations/66308066)   | Carlos Domínguez-Rodríguez           | CC BY 4.0 |
| `cyclamen-persicum.jpg`          | [245377276](https://www.inaturalist.org/observations/245377276) | adamcvean                            | CC0       |
| `dieffenbachia-seguine.jpg`      | [250526941](https://www.inaturalist.org/observations/250526941) | andrew2285                           | CC0       |
| `dracaena-fragrans.jpg`          | [292896823](https://www.inaturalist.org/observations/292896823) | dinomariobob                         | CC0       |
| `dracaena-marginata.jpg`         | [191782875](https://www.inaturalist.org/observations/191782875) | Josiah Londerée                      | CC BY 4.0 |
| `dracaena-trifasciata.jpg`       | [265912972](https://www.inaturalist.org/observations/265912972) | Roman A. Lagazyuk (Роман А. Лагазюк) | CC BY 4.0 |
| `dypsis-lutescens.jpg`           | [392802288](https://www.inaturalist.org/observations/392802288) | zebedeugalinha                       | CC BY 4.0 |
| `echeveria-elegans.jpg`          | [211385818](https://www.inaturalist.org/observations/211385818) | Georgina Ngametua                    | CC0       |
| `epipremnum-aureum.jpg`          | [309283985](https://www.inaturalist.org/observations/309283985) | zebedeugalinha                       | CC BY 4.0 |
| `euphorbia-milii.jpg`            | [295747283](https://www.inaturalist.org/observations/295747283) | zebedeugalinha                       | CC BY 4.0 |
| `euphorbia-pulcherrima.jpg`      | [107324476](https://www.inaturalist.org/observations/107324476) | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `ficus-benjamina.jpg`            | [14605287](https://www.inaturalist.org/observations/14605287)   | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `ficus-elastica.jpg`             | [309285636](https://www.inaturalist.org/observations/309285636) | zebedeugalinha                       | CC BY 4.0 |
| `ficus-lyrata.jpg`               | [107623485](https://www.inaturalist.org/observations/107623485) | Marc Riera                           | CC BY 4.0 |
| `ficus-pumila.jpg`               | [309287266](https://www.inaturalist.org/observations/309287266) | zebedeugalinha                       | CC BY 4.0 |
| `fittonia-albivenis.jpg`         | [237621732](https://www.inaturalist.org/observations/237621732) | Kaden Slone                          | CC BY 4.0 |
| `goeppertia-makoyana.jpg`        | [143120784](https://www.inaturalist.org/observations/143120784) | Emily Abrego                         | CC BY 4.0 |
| `haworthiopsis-attenuata.jpg`    | [346059418](https://www.inaturalist.org/observations/346059418) | nebrooks                             | CC BY 4.0 |
| `hedera-helix.jpg`               | [284935357](https://www.inaturalist.org/observations/284935357) | dinomariobob                         | CC0       |
| `heptapleurum-arboricola.jpg`    | [37252325](https://www.inaturalist.org/observations/37252325)   | Alexis Garretson                     | CC0       |
| `howea-forsteriana.jpg`          | [246442496](https://www.inaturalist.org/observations/246442496) | William Harland                      | CC BY 4.0 |
| `hoya-carnosa.jpg`               | [140030177](https://www.inaturalist.org/observations/140030177) | Takaaki Hattori                      | CC BY 4.0 |
| `hoya-kerrii.jpg`                | [264299502](https://www.inaturalist.org/observations/264299502) | zebedeugalinha                       | CC BY 4.0 |
| `hypoestes-phyllostachya.jpg`    | [199469724](https://www.inaturalist.org/observations/199469724) | Liliana Ramírez-Freire               | CC BY 4.0 |
| `jasminum-polyanthum.jpg`        | [17738823](https://www.inaturalist.org/observations/17738823)   | Murray Dawson                        | CC BY 4.0 |
| `kalanchoe-blossfeldiana.jpg`    | [149770683](https://www.inaturalist.org/observations/149770683) | birdzilla                            | CC BY 4.0 |
| `maranta-leuconeura.jpg`         | [252233009](https://www.inaturalist.org/observations/252233009) | Noland Aull                          | CC BY 4.0 |
| `monstera-adansonii.jpg`         | [413682574](https://www.inaturalist.org/observations/413682574) | Viktor Strenada                      | CC BY 4.0 |
| `monstera-deliciosa.jpg`         | [110676646](https://www.inaturalist.org/observations/110676646) | avocat                               | CC BY 4.0 |
| `nephrolepis-exaltata.jpg`       | [37451539](https://www.inaturalist.org/observations/37451539)   | Cassian                              | CC BY 4.0 |
| `nerium-oleander.jpg`            | [348886885](https://www.inaturalist.org/observations/348886885) | Peter Ngolo                          | CC BY 4.0 |
| `pachira-aquatica.jpg`           | [361804286](https://www.inaturalist.org/observations/361804286) | dinomariobob                         | CC0       |
| `peperomia-caperata.jpg`         | [259639722](https://www.inaturalist.org/observations/259639722) | Ashwin A                             | CC BY 4.0 |
| `peperomia-obtusifolia.jpg`      | [140419509](https://www.inaturalist.org/observations/140419509) | L.J. Lamera                          | CC BY 4.0 |
| `philodendron-hederaceum.jpg`    | [37323626](https://www.inaturalist.org/observations/37323626)   | Marci Howdyshell                     | CC BY 4.0 |
| `pilea-peperomioides.jpg`        | [343957760](https://www.inaturalist.org/observations/343957760) | Tiago Lubiana                        | CC0       |
| `rhapis-excelsa.jpg`             | [387746293](https://www.inaturalist.org/observations/387746293) | zebedeugalinha                       | CC BY 4.0 |
| `saintpaulia-ionantha.jpg`       | [209229568](https://www.inaturalist.org/observations/209229568) | Roman A. Lagazyuk (Роман А. Лагазюк) | CC BY 4.0 |
| `schlumbergera-truncata.jpg`     | [4891565](https://www.inaturalist.org/observations/4891565)     | Luis J. Romero                       | CC BY 4.0 |
| `spathiphyllum-wallisii.jpg`     | [294066478](https://www.inaturalist.org/observations/294066478) | zebedeugalinha                       | CC BY 4.0 |
| `strelitzia-nicolai.jpg`         | [158208755](https://www.inaturalist.org/observations/158208755) | Ellky Arteta Paredes                 | CC BY 4.0 |
| `strelitzia-reginae.jpg`         | [33262343](https://www.inaturalist.org/observations/33262343)   | Luis F. Ramírez                      | CC BY 4.0 |
| `syngonium-podophyllum.jpg`      | [345471331](https://www.inaturalist.org/observations/345471331) | Pablo Cauã da Silva Toledo           | CC BY 4.0 |
| `tradescantia-zebrina.jpg`       | [114588492](https://www.inaturalist.org/observations/114588492) | Greg III Espera                      | CC BY 4.0 |
| `zamioculcas-zamiifolia.jpg`     | [70609471](https://www.inaturalist.org/observations/70609471)   | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `ocimum-basilicum.jpg`           | [399156421](https://www.inaturalist.org/observations/399156421) | zebedeugalinha                       | CC BY 4.0 |
| `mentha-spicata.jpg`             | [954471](https://www.inaturalist.org/observations/954471)       | Jon Sullivan                         | CC BY 4.0 |
| `salvia-rosmarinus.jpg`          | [414824131](https://www.inaturalist.org/observations/414824131) | zebedeugalinha                       | CC BY 4.0 |
| `thymus-vulgaris.jpg`            | [23011400](https://www.inaturalist.org/observations/23011400)   | Julien Renoult                       | CC BY 4.0 |
| `petroselinum-crispum.jpg`       | [77718496](https://www.inaturalist.org/observations/77718496)   | Jon Sullivan                         | CC BY 4.0 |
| `lavandula-angustifolia.jpg`     | [181272283](https://www.inaturalist.org/observations/181272283) | luluchouette                         | CC BY 4.0 |
| `adiantum-raddianum.jpg`         | [19349166](https://www.inaturalist.org/observations/19349166)   | Jacqui Geux                          | CC BY 4.0 |
| `platycerium-bifurcatum.jpg`     | [327219076](https://www.inaturalist.org/observations/327219076) | David Thompson                       | CC BY 4.0 |
| `davallia-fejeensis.jpg`         | [213720543](https://www.inaturalist.org/observations/213720543) | Diogo Luiz                           | CC BY 4.0 |
| `phlebodium-aureum.jpg`          | [209894754](https://www.inaturalist.org/observations/209894754) | Patrícia Mees                        | CC BY 4.0 |
| `soleirolia-soleirolii.jpg`      | [418617920](https://www.inaturalist.org/observations/418617920) | zebedeugalinha                       | CC BY 4.0 |
| `ajuga-reptans.jpg`              | [75456306](https://www.inaturalist.org/observations/75456306)   | Codrin Bucur                         | CC BY 4.0 |
| `lysimachia-nummularia.jpg`      | [83452636](https://www.inaturalist.org/observations/83452636)   | Bruce Cook                           | CC0       |
| `callisia-repens.jpg`            | [93099092](https://www.inaturalist.org/observations/93099092)   | Victor Farjalla Pontes               | CC BY 4.0 |
| `gardenia-jasminoides.jpg`       | [111928125](https://www.inaturalist.org/observations/111928125) | Takaaki Hattori                      | CC BY 4.0 |
| `hydrangea-macrophylla.jpg`      | [308290903](https://www.inaturalist.org/observations/308290903) | zebedeugalinha                       | CC BY 4.0 |
| `solanum-lycopersicum.jpg`       | [409695057](https://www.inaturalist.org/observations/409695057) | J. Brucker                           | CC BY 4.0 |
| `capsicum-annuum.jpg`            | [325474352](https://www.inaturalist.org/observations/325474352) | Joey Santore                         | CC BY 4.0 |
| `fragaria-x-ananassa.jpg`        | [295235670](https://www.inaturalist.org/observations/295235670) | Екатерина Гущина                     | CC BY 4.0 |
| `citrus-x-limon.jpg`             | [124494490](https://www.inaturalist.org/observations/124494490) | Étienne Léveillé-Bourret             | CC BY 4.0 |
| `cucumis-sativus.jpg`            | [31658105](https://www.inaturalist.org/observations/31658105)   | Geetha Ramaswami                     | CC0       |
| `lactuca-sativa.jpg`             | [420246251](https://www.inaturalist.org/observations/420246251) | Paulo Nogueira                       | CC BY 4.0 |
| `adiantum-capillus-veneris.jpg`  | [291883749](https://www.inaturalist.org/observations/291883749) | Marios Thoma                         | CC BY 4.0 |
| `asplenium-antiquum.jpg`         | [20776890](https://www.inaturalist.org/observations/20776890)   | 呂一起(Lyu yi-chi)                   | CC BY 4.0 |
| `asplenium-bulbiferum.jpg`       | [243687464](https://www.inaturalist.org/observations/243687464) | wild_wind                            | CC BY 4.0 |
| `asplenium-scolopendrium.jpg`    | [78215722](https://www.inaturalist.org/observations/78215722)   | J Castillo                           | CC BY 4.0 |
| `cyrtomium-falcatum.jpg`         | [196115513](https://www.inaturalist.org/observations/196115513) | WATANABE Hitoshi 渡辺仁              | CC BY 4.0 |
| `dicksonia-antarctica.jpg`       | [115330618](https://www.inaturalist.org/observations/115330618) | Cowirrie                             | CC0       |
| `dryopteris-carthusiana.jpg`     | [227056745](https://www.inaturalist.org/observations/227056745) | Timothy McNitt                       | CC BY 4.0 |
| `dryopteris-filix-mas.jpg`       | [247213502](https://www.inaturalist.org/observations/247213502) | Daniel                               | CC0       |
| `nephrolepis-cordifolia.jpg`     | [299121416](https://www.inaturalist.org/observations/299121416) | Martin Rady                          | CC BY 4.0 |
| `pellaea-rotundifolia.jpg`       | [126031469](https://www.inaturalist.org/observations/126031469) | Jenny Saito                          | CC BY 4.0 |
| `polypodium-vulgare.jpg`         | [42113248](https://www.inaturalist.org/observations/42113248)   | rempson                              | CC BY 4.0 |
| `polystichum-setiferum.jpg`      | [218580733](https://www.inaturalist.org/observations/218580733) | Clément Maouche                      | CC BY 4.0 |
| `pteris-cretica.jpg`             | [19463803](https://www.inaturalist.org/observations/19463803)   | Pieter Pelser                        | CC BY 4.0 |
| `pteris-ensiformis.jpg`          | [187890514](https://www.inaturalist.org/observations/187890514) | Kalvin Chan                          | CC BY 4.0 |
| `hibiscus-rosa-sinensis.jpg`     | [401407790](https://www.inaturalist.org/observations/401407790) | zebedeugalinha                       | CC BY 4.0 |
| `pelargonium-x-hortorum.jpg`     | [292408995](https://www.inaturalist.org/observations/292408995) | zebedeugalinha                       | CC BY 4.0 |
| `gerbera-jamesonii.jpg`          | [405059320](https://www.inaturalist.org/observations/405059320) | Stefan Wolmarans                     | CC BY 4.0 |
| `salvia-officinalis.jpg`         | [336984470](https://www.inaturalist.org/observations/336984470) | Mirko Ubović                         | CC0       |
| `origanum-vulgare.jpg`           | [302207946](https://www.inaturalist.org/observations/302207946) | zebedeugalinha                       | CC BY 4.0 |
| `origanum-majorana.jpg`          | [18501937](https://www.inaturalist.org/observations/18501937)   | Daniel Cahen                         | CC BY 4.0 |
| `coriandrum-sativum.jpg`         | [300977720](https://www.inaturalist.org/observations/300977720) | zebedeugalinha                       | CC BY 4.0 |
| `anethum-graveolens.jpg`         | [371595571](https://www.inaturalist.org/observations/371595571) | Sergey Basalaev                      | CC BY 4.0 |
| `allium-schoenoprasum.jpg`       | [28542168](https://www.inaturalist.org/observations/28542168)   | Alexander Dubynin                    | CC BY 4.0 |
| `melissa-officinalis.jpg`        | [71510659](https://www.inaturalist.org/observations/71510659)   | Gavin Slater                         | CC BY 4.0 |
| `mentha-x-piperita.jpg`          | [393794070](https://www.inaturalist.org/observations/393794070) | Rocío Esmeralda Pose                 | CC BY 4.0 |
| `laurus-nobilis.jpg`             | [373570862](https://www.inaturalist.org/observations/373570862) | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `artemisia-dracunculus.jpg`      | [138205413](https://www.inaturalist.org/observations/138205413) | Eric Lamb                            | CC BY 4.0 |
| `cymbopogon-citratus.jpg`        | [119630644](https://www.inaturalist.org/observations/119630644) | Agnes                                | CC BY 4.0 |
| `anthriscus-cerefolium.jpg`      | [196008965](https://www.inaturalist.org/observations/196008965) | Ross Krisztina                       | CC BY 4.0 |
| `satureja-hortensis.jpg`         | [88508204](https://www.inaturalist.org/observations/88508204)   | Виктор                               | CC BY 4.0 |
| `levisticum-officinale.jpg`      | [158349385](https://www.inaturalist.org/observations/158349385) | Scott Shanks                         | CC BY 4.0 |
| `solanum-melongena.jpg`          | [265298178](https://www.inaturalist.org/observations/265298178) | zebedeugalinha                       | CC BY 4.0 |
| `phaseolus-vulgaris.jpg`         | [57561029](https://www.inaturalist.org/observations/57561029)   | lucky                                | CC BY 4.0 |
| `pisum-sativum.jpg`              | [316894649](https://www.inaturalist.org/observations/316894649) | zebedeugalinha                       | CC BY 4.0 |
| `cucurbita-pepo.jpg`             | [134427168](https://www.inaturalist.org/observations/134427168) | Dave Behm                            | CC0       |
| `spinacia-oleracea.jpg`          | [302812611](https://www.inaturalist.org/observations/302812611) | Tanzil Rahman Tonoy                  | CC0       |
| `daucus-carota.jpg`              | [371801398](https://www.inaturalist.org/observations/371801398) | zebedeugalinha                       | CC BY 4.0 |
| `raphanus-sativus.jpg`           | [39240861](https://www.inaturalist.org/observations/39240861)   | 葉子                                 | CC0       |
| `brassica-oleracea.jpg`          | [98791041](https://www.inaturalist.org/observations/98791041)   | rainerburkard                        | CC BY 4.0 |
| `beta-vulgaris.jpg`              | [316894845](https://www.inaturalist.org/observations/316894845) | zebedeugalinha                       | CC BY 4.0 |
| `allium-cepa.jpg`                | [381623523](https://www.inaturalist.org/observations/381623523) | Mirko Ubović                         | CC0       |
| `solanum-tuberosum.jpg`          | [363014018](https://www.inaturalist.org/observations/363014018) | zebedeugalinha                       | CC BY 4.0 |
| `rubus-idaeus.jpg`               | [297202058](https://www.inaturalist.org/observations/297202058) | Senna Bryce Robeson                  | CC BY 4.0 |
| `vaccinium-corymbosum.jpg`       | [180422226](https://www.inaturalist.org/observations/180422226) | Tom Scavo                            | CC BY 4.0 |
| `cucumis-melo.jpg`               | [248409674](https://www.inaturalist.org/observations/248409674) | Andrea Villarreal Rodríguez          | CC BY 4.0 |
| `vinca-minor.jpg`                | [24880554](https://www.inaturalist.org/observations/24880554)   | mcmullenc14                          | CC0       |
| `lamium-maculatum.jpg`           | [279835294](https://www.inaturalist.org/observations/279835294) | Tom Norton                           | CC BY 4.0 |
| `thymus-serpyllum.jpg`           | [231510151](https://www.inaturalist.org/observations/231510151) | Frank R. Williams                    | CC0       |
| `phlox-subulata.jpg`             | [110062711](https://www.inaturalist.org/observations/110062711) | Lindsey G.                           | CC BY 4.0 |
| `cerastium-tomentosum.jpg`       | [163794930](https://www.inaturalist.org/observations/163794930) | Robert H. Wardell                    | CC0       |
| `liriope-muscari.jpg`            | [134192423](https://www.inaturalist.org/observations/134192423) | Liz Crafford                         | CC BY 4.0 |
| `delosperma-cooperi.jpg`         | [36523336](https://www.inaturalist.org/observations/36523336)   | danygl                               | CC BY 4.0 |
| `euonymus-fortunei.jpg`          | [292478226](https://www.inaturalist.org/observations/292478226) | dinomariobob                         | CC0       |
| `trifolium-repens.jpg`           | [48588712](https://www.inaturalist.org/observations/48588712)   | Sandy Wolkenberg                     | CC BY 4.0 |
| `dichondra-micrantha.jpg`        | [323920810](https://www.inaturalist.org/observations/323920810) | Shiwen Yu                            | CC0       |
| `campanula-poscharskyana.jpg`    | [247434625](https://www.inaturalist.org/observations/247434625) | Alexis Tinker-Tsavalas               | CC BY 4.0 |
| `aubrieta-deltoidea.jpg`         | [247826544](https://www.inaturalist.org/observations/247826544) | Andreas Taeger                       | CC BY 4.0 |
| `echinocactus-grusonii.jpg`      | [31966082](https://www.inaturalist.org/observations/31966082)   | Juan Carlos Fonseca Mata             | CC BY 4.0 |
| `opuntia-microdasys.jpg`         | [191129540](https://www.inaturalist.org/observations/191129540) | Matt Lavin                           | CC BY 4.0 |
| `mammillaria-hahniana.jpg`       | [18916426](https://www.inaturalist.org/observations/18916426)   | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `gymnocalycium-mihanovichii.jpg` | [52825779](https://www.inaturalist.org/observations/52825779)   | Greg III Espera                      | CC BY 4.0 |
| `sempervivum-tectorum.jpg`       | [306199429](https://www.inaturalist.org/observations/306199429) | fmunoz                               | CC BY 4.0 |
| `sedum-morganianum.jpg`          | [305581844](https://www.inaturalist.org/observations/305581844) | zebedeugalinha                       | CC BY 4.0 |
| `lithops-lesliei.jpg`            | [142145056](https://www.inaturalist.org/observations/142145056) | T. J. Samojedny                      | CC BY 4.0 |
| `portulacaria-afra.jpg`          | [342579633](https://www.inaturalist.org/observations/342579633) | Henry de Lange                       | CC BY 4.0 |
| `buxus-sempervirens.jpg`         | [390400410](https://www.inaturalist.org/observations/390400410) | Diego González Dopico                | CC BY 4.0 |
| `syringa-vulgaris.jpg`           | [114011312](https://www.inaturalist.org/observations/114011312) | eb50                                 | CC0       |
| `buddleja-davidii.jpg`           | [124932198](https://www.inaturalist.org/observations/124932198) | Stephen James McWilliam              | CC0       |
| `hibiscus-syriacus.jpg`          | [225543177](https://www.inaturalist.org/observations/225543177) | a_virginian                          | CC BY 4.0 |
| `forsythia-x-intermedia.jpg`     | [10646443](https://www.inaturalist.org/observations/10646443)   | Ana Ka'ahanui                        | CC BY 4.0 |
| `camellia-japonica.jpg`          | [333591395](https://www.inaturalist.org/observations/333591395) | zebedeugalinha                       | CC BY 4.0 |
| `rhododendron-simsii.jpg`        | [109525869](https://www.inaturalist.org/observations/109525869) | Toby Y                               | CC BY 4.0 |
| `hydrangea-paniculata.jpg`       | [389001025](https://www.inaturalist.org/observations/389001025) | ITÔ, Hiroki                          | CC BY 4.0 |
| `viburnum-tinus.jpg`             | [406477138](https://www.inaturalist.org/observations/406477138) | zebedeugalinha                       | CC BY 4.0 |
| `spiraea-japonica.jpg`           | [291288114](https://www.inaturalist.org/observations/291288114) | Nathan Piechocki                     | CC0       |
| `weigela-florida.jpg`            | [282842418](https://www.inaturalist.org/observations/282842418) | Владимир Дворкин                     | CC BY 4.0 |
| `philadelphus-coronarius.jpg`    | [26357386](https://www.inaturalist.org/observations/26357386)   | Gianni Del Bufalo bygdb              | CC BY 4.0 |
| `acer-palmatum.jpg`              | [140204732](https://www.inaturalist.org/observations/140204732) | Sandy Wolkenberg                     | CC BY 4.0 |
| `olea-europaea.jpg`              | [375957739](https://www.inaturalist.org/observations/375957739) | zebedeugalinha                       | CC BY 4.0 |
| `araucaria-heterophylla.jpg`     | [211542004](https://www.inaturalist.org/observations/211542004) | Donna Belder                         | CC BY 4.0 |
| `ficus-microcarpa.jpg`           | [120599062](https://www.inaturalist.org/observations/120599062) | Kevin Faccenda                       | CC BY 4.0 |
| `ginkgo-biloba.jpg`              | [97018142](https://www.inaturalist.org/observations/97018142)   | Matt Schultz                         | CC0       |
| `magnolia-grandiflora.jpg`       | [185315268](https://www.inaturalist.org/observations/185315268) | Nonbinary-Naturalist                 | CC0       |
| `prunus-serrulata.jpg`           | [352809234](https://www.inaturalist.org/observations/352809234) | Lauren N                             | CC0       |
| `betula-pendula.jpg`             | [46481172](https://www.inaturalist.org/observations/46481172)   | Нурхайдарова Татьяна                 | CC BY 4.0 |
| `lagerstroemia-indica.jpg`       | [181794585](https://www.inaturalist.org/observations/181794585) | Nonbinary-Naturalist                 | CC0       |

## Mushroom photos

One photo per mushroom in the app (`public/mushrooms/`), from iNaturalist observations. Resized to 500 px and recompressed, with all metadata (including location) removed. None show people.

| File                           | Observation                                                                                                      | Author            | License   |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ----------------- | --------- |
| `agaricus-campestris.jpg`      | [53201854](https://www.inaturalist.org/observations/53201854)                                                    | Kevin Speray      | CC BY 4.0 |
| `agaricus-xanthodermus.jpg`    | [87794170](https://www.inaturalist.org/observations/87794170)                                                    | Anisha Kumra      | CC BY 4.0 |
| `amanita-bisporigera.jpg`      | [178768388](https://www.inaturalist.org/observations/178768388)                                                  | Alan Rockefeller  | CC BY 4.0 |
| `amanita-muscaria.jpg`         | [242423358](https://www.inaturalist.org/observations/242423358)                                                  | Johan Adler       | CC BY 4.0 |
| `amanita-pantherina.jpg`       | [121146645](https://www.inaturalist.org/observations/121146645)                                                  | Liubov Ilminska   | CC0       |
| `amanita-phalloides.jpg`       | [221717534](https://www.inaturalist.org/observations/221717534)                                                  | Sofia Zvolanek    | CC BY 4.0 |
| `calvatia-gigantea.jpg`        | [400901506](https://www.inaturalist.org/observations/400901506)                                                  | sofi v            | CC BY 4.0 |
| `cantharellus-cibarius.jpg`    | [241726630](https://www.inaturalist.org/observations/241726630)                                                  | Piermario Maculan | CC0       |
| `clitocybe-dealbata.jpg`       | [57124250](https://www.inaturalist.org/observations/57124250) (filed there as _Collybia rivulosa_, a newer name) | Sigrid Jakob      | CC0       |
| `chlorophyllum-molybdites.jpg` | [27947453](https://www.inaturalist.org/observations/27947453)                                                    | txaggie90         | CC BY 4.0 |
| `flammulina-velutipes.jpg`     | [169114137](https://www.inaturalist.org/observations/169114137)                                                  | Caroline Edwards  | CC0       |
| `galerina-marginata.jpg`       | [342568493](https://www.inaturalist.org/observations/342568493)                                                  | victor laborde    | CC BY 4.0 |
| `gyromitra-esculenta.jpg`      | [22103341](https://www.inaturalist.org/observations/22103341)                                                    | Christian Kahle   | CC0       |
| `hypholoma-fasciculare.jpg`    | [104726384](https://www.inaturalist.org/observations/104726384)                                                  | Michel Langeveld  | CC BY 4.0 |
| `lycoperdon-perlatum.jpg`      | [255872820](https://www.inaturalist.org/observations/255872820)                                                  | Michael Nerrie    | CC BY 4.0 |
| `macrolepiota-procera.jpg`     | [8388707](https://www.inaturalist.org/observations/8388707)                                                      | Kostas Zontanos   | CC BY 4.0 |
| `marasmius-oreades.jpg`        | [3009505](https://www.inaturalist.org/observations/3009505)                                                      | Peter de Lange    | CC0       |
| `morchella-americana.jpg`      | [117214747](https://www.inaturalist.org/observations/117214747)                                                  | Alan Rockefeller  | CC BY 4.0 |
| `omphalotus-illudens.jpg`      | [325426059](https://www.inaturalist.org/observations/325426059)                                                  | Rorey             | CC BY 4.0 |
| `omphalotus-olivascens.jpg`    | [193970609](https://www.inaturalist.org/observations/193970609)                                                  | Pen37fd           | CC0       |
| `scleroderma-citrinum.jpg`     | [10259135](https://www.inaturalist.org/observations/10259135)                                                    | Beth Ace          | CC BY 4.0 |

## README images

The banner and `docs/screenshots/` show the app with images credited above. The bird of paradise scan uses Hilal's photo from Figma, the mushroom result uses `amanita-muscaria.jpg` (Johan Adler, CC BY 4.0), and the leaf in the Diagnose result is from PlantVillage (CC BY-SA 3.0). The Garden and the Hub show demo data only.

The demo video in `docs/demo/` shows the app with the same photos, plus Hilal's photo of a potted plant in the Light meter. The voiceover was made with ElevenLabs (voice: Mira), from a script about this project.
