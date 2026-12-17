/**
 * Kala Guru - Central Art & City Database
 * Single editable source of truth for all cities, art names, descriptions,
 * image paths, video URLs, and teaching steps.
 * 
 * Edit this file to update or add any art forms, steps, or video links.
 */

const KALA_GURU_DATA = {
  // 7 Mandatory Active Cities
  activeCities: [
    {
      id: "nagpur",
      cityName: "Nagpur",
      artName: "Chitari art",
      tagline: "The 250-Year-Old Royal Maratha Folk Painting Guild",
      imagePath: "images/nagpur.svg",
      placeholderJpgPath: "images/nagpur.jpg",
      videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A", // Replace with your Chitari art video URL
      shortDescription: "Chitari art originated over 250 years ago in Nagpur's historic Chitaroli quarter under the royal patronage of the Bhonsle Maratha rulers. Practiced by the hereditary Chitari artisan community, this folk tradition is celebrated for its bold hand-painted murals, wooden shrines, and festive temple banners. The art revolves around royal peacocks, blooming lotuses, divine vahanas, and auspicious floral borders. Artists traditionally grind mineral vermilion, lapis blue, turmeric yellow, and lamp soot mixed with natural gum arabic. What makes Chitari art truly special is its striking graphic black outlines, dynamic almond-shaped eyes, and rhythmic curvilinear grace.",
      palette: [
        { name: "Sindoor Red", hex: "#C5221F", role: "Lotus petals & royal accents" },
        { name: "Peacock Indigo", hex: "#0E7490", role: "Peacock neck & water ripples" },
        { name: "Surya Gold", hex: "#F59E0B", role: "Feather fan & ornaments" },
        { name: "Paan Leaf Green", hex: "#15803D", role: "Foliage & floral stems" },
        { name: "Kajal Black", hex: "#111827", role: "Primary bold outlines" },
        { name: "Chuna White", hex: "#FFFFFF", role: "Eye pupils & highlights" }
      ],
      teachingSteps: [
        {
          stepNumber: 1,
          title: "Prepare the Base Tone",
          instruction: "Select a soft parchment background tone representing handmade cotton paper or seasoned teakwood board.",
          hint: "Folk art begins on a warm earthen foundation rather than harsh stark white."
        },
        {
          stepNumber: 2,
          title: "Draw the Lotus Throne (Kamal Base)",
          instruction: "Sketch two curved symmetrical petal brackets at the lower center to form the sacred lotus pedestal.",
          hint: "Ensure the left and right lotus petals curve gently upwards like cupped hands."
        },
        {
          stepNumber: 3,
          title: "Form the Regal S-Curve Neck",
          instruction: "Draw an elegant vertical 'S' shape rising proudly from the lotus to outline the proud chest and neck of the royal peacock.",
          hint: "Keep the chest swelling outward to capture the majestic stance typical of Maratha court art."
        },
        {
          stepNumber: 4,
          title: "Crown with the Three-Point Crest (Kalgi)",
          instruction: "Add the royal three-pronged coronet atop the head, tipped with ornamental pearls.",
          hint: "Keep the three tips equidistant and top each with a fine circular dot."
        },
        {
          stepNumber: 5,
          title: "Draw the Radiating Fan Tail",
          instruction: "Sweep arched curved feathers spreading outward like an imperial ceremonial fan behind the body.",
          hint: "Make the arched feathers expand outward uniformly from the back."
        },
        {
          stepNumber: 6,
          title: "Detail the Expressive Eye and Beak",
          instruction: "Carefully draw an almond-shaped eye with a sharp pointed pupil and a small curved beak.",
          hint: "Chitari faces are renowned for their wide, wakeful, compassionate gaze."
        },
        {
          stepNumber: 7,
          title: "Apply Traditional Royal Colors",
          instruction: "Fill the neck with deep peacock indigo, the wing arches with warm golden ochre, and the lotus base with sindoor red.",
          hint: "Use solid, flat color fills first before adding final details."
        },
        {
          stepNumber: 8,
          title: "Reinforce Graphic Black Contours",
          instruction: "Retrace all primary boundaries with crisp, confident black brushwork to give the piece its iconic Chitaroli pop.",
          hint: "Continuous, steady strokes create the sharp folk definition."
        }
      ],
      referenceGuideSvgPath: "M140,340 C170,300 200,300 200,340 C200,300 230,300 260,340 M200,310 C170,290 160,240 180,180 C190,140 170,120 180,90 C190,70 210,70 215,85 C220,110 200,140 215,180 C230,220 220,280 200,310 M190,75 L180,45 M197,70 L197,40 M205,73 L215,45 M210,190 C260,160 330,170 340,240 C350,290 280,320 220,300"
    },
    {
      id: "amravati",
      cityName: "Amravati",
      artName: "Korku art",
      tagline: "Sacred Melghat Memorial Totems & Celestial Icons",
      imagePath: "images/amravati.svg",
      placeholderJpgPath: "images/amravati.jpg",
      videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A", // Replace with your Korku art video URL
      shortDescription: "Korku art belongs to the indigenous Korku community residing in the dense Melghat tiger forests of Amravati district. Centered around ancestral memorial pillars called 'Munda', this art pays homage to departed souls, nature spirits, and cosmic guardians. Its signature motifs include the radiant Sun God (Gomaj), the crescent moon, guardian horse riders, and geometric human warriors. Historically carved onto seasoned teakwood with simple chisels and painted with forest soot, river clay, and lime. What makes Korku art distinct is its powerful Austroasiatic geometric abstraction, featuring inverted triangular torsos and rhythmic chisel-like diagonal chevron patterns.",
      palette: [
        { name: "Teak Brown", hex: "#78350F", role: "Wood base & figures" },
        { name: "Melghat Ochre", hex: "#D97706", role: "Sun rays & celestial body" },
        { name: "Forest Ash White", hex: "#FAFAF9", role: "High-contrast markings" },
        { name: "Charcoal Black", hex: "#18181B", role: "Outlines & weapon spears" }
      ],
      teachingSteps: [
        {
          stepNumber: 1,
          title: "Select Wood Tone Ground",
          instruction: "Establish an earthy weathered wood background representing sacred Satpura forest teak.",
          hint: "A deep warm brown base mimics the aged teakwood grain of traditional Munda totems."
        },
        {
          stepNumber: 2,
          title: "Construct the Sacred Sun God (Gomaj)",
          instruction: "Draw a prominent circular disc in the upper sky portion of the canvas.",
          hint: "Ensure the circle is well centered near the top third."
        },
        {
          stepNumber: 3,
          title: "Radiate Solar Spear Rays",
          instruction: "Draw triangular and straight radiating rays extending outward from the sun disk in balanced compass directions.",
          hint: "In Korku cosmology, the sun's rays protect the spirit from all directions."
        },
        {
          stepNumber: 4,
          title: "Build the Upper Inverted Triangle",
          instruction: "Below the sun, draw an upside-down triangle that represents the broad chest and shoulders of the warrior guardian.",
          hint: "Keep the bottom vertex tapering sharply toward the waist."
        },
        {
          stepNumber: 5,
          title: "Connect the Lower Base Triangle",
          instruction: "Attach an upright triangle meeting at the waist vertex, completing the iconic hourglass tribal torso.",
          hint: "The two opposing triangles must touch cleanly at the center point."
        },
        {
          stepNumber: 6,
          title: "Add Guardian Head and Ancestral Spear",
          instruction: "Place a round head above the shoulders and draw a vertical straight staff or spear held firmly along the side.",
          hint: "The warrior holds a long protective lance anchored into the ground."
        },
        {
          stepNumber: 7,
          title: "Etch Chisel Chevron Hatches",
          instruction: "Use the hatching tool to inscribe parallel diagonal grooves inside the triangular bodies.",
          hint: "These diagonal lines replicate traditional adze chisel notches on wood."
        },
        {
          stepNumber: 8,
          title: "Finalize High-Contrast Whitewash Highlights",
          instruction: "Highlight the eyes, sun perimeter, and warrior belt with chalk white against the dark charcoal contours.",
          hint: "High contrast between chalk white and dark wood makes the totem visually striking."
        }
      ],
      referenceGuideSvgPath: "M200,110 m-35,0 a35,35 0 1,0 70,0 a35,35 0 1,0 -70,0 M200,60 L200,45 M200,160 L200,175 M150,110 L135,110 M250,110 L265,110 M200,190 L160,250 L240,250 Z M200,250 L150,330 L250,330 Z M200,175 m-15,0 a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0 M140,165 L140,350"
    },
    {
      id: "akola",
      cityName: "Akola",
      artName: "Terracotta art",
      tagline: "Varhad Agrarian Clay Votives & Bail Pola Horn Murals",
      imagePath: "images/akola.svg",
      placeholderJpgPath: "images/akola.jpg",
      videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A", // Replace with your Terracotta art video URL
      shortDescription: "Akola lies in the fertile agrarian heartland of the Varhad region, famed for its ancient terracotta votives and festive agricultural art. Rooted in the Kumbhar pottery tradition, local artisans shape rich river silt into sacred masks, village guardian deities, and ornate Bail Pola bull figurines. The art prominently celebrates 'Sarja-Raja'—the farmer's revered pair of bullocks decorated with spiraling horn paintings, bell garlands, and threshold Mandana floor graphics. Pigments are harvested directly from nature: red geru clay, limestone paste, powdered turmeric, and soot. What makes Akola terracotta unique is its bold muscular silhouettes, spiraling festive horn ribbons, and deep connection to agrarian thanksgiving.",
      palette: [
        { name: "Fired Terracotta", hex: "#9A3412", role: "Core earthenware body" },
        { name: "Haldi Ochre", hex: "#F59E0B", role: "Horn ribbons & festive crown" },
        { name: "Geru Red", hex: "#B91C1C", role: "Spiraling horn stripes" },
        { name: "Chuna Chalk", hex: "#FFFFFF", role: "Sacred white body & bells" },
        { name: "Indigo Blue", hex: "#1D4ED8", role: "Decorative contrast bands" }
      ],
      teachingSteps: [
        {
          stepNumber: 1,
          title: "Prepare Terracotta Silt Base",
          instruction: "Begin with a rich burnt-orange terracotta background representing the sun-baked clay of Akola pottery kilns.",
          hint: "The warm earthen foundation gives depth to all subsequent chalk and pigment lines."
        },
        {
          stepNumber: 2,
          title: "Shape the Regal Bullock Face",
          instruction: "Draw an upright oval in the center canvas for the head, with a gentle tapering curve toward the muzzle.",
          hint: "Keep the facial proportion tall and stately."
        },
        {
          stepNumber: 3,
          title: "Draw Sweeping Horn Curves",
          instruction: "Extend two magnificent, towering horn arches curling gracefully upward and outward like twin crescents.",
          hint: "In Vidarbha Pola tradition, tall sweeping horns symbolize strength and dignity."
        },
        {
          stepNumber: 4,
          title: "Add the Powerful Shoulder Hump (Khandha)",
          instruction: "Sketch the muscular rounded hump along the neck line, showing the bullock's agrarian vitality.",
          hint: "A smooth rounded curve over the shoulder establishes authentic anatomy."
        },
        {
          stepNumber: 5,
          title: "Draw Forehead Bashinga (Crown)",
          instruction: "Sketch a triangular ornamental forehead crown between the horn bases, adorned with geometric mirrors.",
          hint: "Bashinga is the sacred wedding-style diadem tied on bullocks during the Pola festival."
        },
        {
          stepNumber: 6,
          title: "Paint Spiral Horn Ribbons",
          instruction: "Draw alternating diagonal ribbons across both horns in festive yellow, red, and blue stripes.",
          hint: "Vary the colors along the spiral to make the horns pop vibrantly."
        },
        {
          stepNumber: 7,
          title: "Add Bell Garlands and Eyes",
          instruction: "Draw a curved necklace around the throat dotted with round brass bells, and detail the serene expressive eyes.",
          hint: "Drape the garland loosely so it follows the curve of the chest."
        },
        {
          stepNumber: 8,
          title: "Outline with Bold Terracotta Accents",
          instruction: "Finalize all boundaries with deep terracotta and dark charcoal lines to complete the festive votive look.",
          hint: "Clean outline separation enhances the handcrafted ceramic look."
        }
      ],
      referenceGuideSvgPath: "M170,180 C140,110 110,60 90,30 M230,180 C260,110 290,60 310,30 M200,240 m-45,0 a45,65 0 1,0 90,0 a45,65 0 1,0 -90,0 M200,165 L175,200 L225,200 Z M150,290 C120,260 110,210 130,180 M200,285 m-25,0 a25,18 0 1,0 50,0 a25,18 0 1,0 -50,0"
    },
    {
      id: "chandrapur",
      cityName: "Chandrapur",
      artName: "Gond art",
      tagline: "Sacred Forest Tree of Life & Rhythmic Dot Textures",
      imagePath: "images/chandrapur.svg",
      placeholderJpgPath: "images/chandrapur.jpg",
      videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A", // Replace with your Gond art video URL
      shortDescription: "Chandrapur, blessed with the ancient forests of Tadoba and the Wainganga river, is a world-celebrated cradle of Gond art. Created by the Pardhan Gond tribal community, this style is founded on the spiritual belief that viewing beautiful sacred motifs brings good fortune. Paintings depict the cosmic Tree of Life, graceful dancing deer, flying peacock spirits, and forest tigers. Historically painted on mud and cow dung hut walls using red soil (geru), yellow clay (ramraj), crushed leaves, and soot. What makes Gond art unmistakable is its hypnotic signature texture: repetitive equidistant dots, fine dashed scales, and undulating contour lines that give life to every creature.",
      palette: [
        { name: "Geru Red", hex: "#B83A24", role: "Sacred tree trunk & deer" },
        { name: "Haldi Ochre", hex: "#E5A93B", role: "Main animal silhouette & foliage" },
        { name: "Forest Green", hex: "#2E5D34", role: "Mahua leaves & sprouts" },
        { name: "Kajal Black", hex: "#1C1917", role: "Signature dots & outlines" },
        { name: "Khadiya White", hex: "#F3ECE1", role: "Background & highlight dots" },
        { name: "Deep Indigo", hex: "#1E3A8A", role: "Spirit bird feathers" }
      ],
      teachingSteps: [
        {
          stepNumber: 1,
          title: "Set Natural Handmade Clay Ground",
          instruction: "Select a soft warm parchment hue imitating traditional cow-dung and clay washed village walls.",
          hint: "The warm background gives natural warmth to Gond earth pigments."
        },
        {
          stepNumber: 2,
          title: "Draw the Curved Tree of Life Trunk",
          instruction: "Sketch a wide, gently curving tree trunk flowing upward from the lower center, branching into organic arms.",
          hint: "Gond trees are never rigid; let the branches curl like water currents."
        },
        {
          stepNumber: 3,
          title: "Outline the Graceful Forest Deer",
          instruction: "Beside the tree, draw the fluid silhouette of the deer with an elongated arched neck and curving back.",
          hint: "Avoid straight lines; capture the rhythmic, organic flow of the animal's movement."
        },
        {
          stepNumber: 4,
          title: "Draw Branching Antlers and Tail",
          instruction: "Add delicate branching antlers like tree twigs above the deer's head, and a soft curving tail.",
          hint: "Gond art poetically blends animal features with plants and branches."
        },
        {
          stepNumber: 5,
          title: "Divide the Body into Flowing Contour Channels",
          instruction: "Draw light internal flowing contour lines inside the deer's body and tree trunk to create texture zones.",
          hint: "These internal sections will hold your signature Gond dot patterns."
        },
        {
          stepNumber: 6,
          title: "Stamp Signature Gond Dots (Bindus)",
          instruction: "Select the Gond Dots tool and place evenly spaced, rhythmic rows of dots along the internal contour lines.",
          hint: "Keep the dots neatly spaced and concentric—this is the true heartbeat of Gond art."
        },
        {
          stepNumber: 7,
          title: "Infill with Traditional Earthen Tones",
          instruction: "Apply bold contrasts: turmeric yellow on the deer body, terracotta red on the trunk, and forest green on leaves.",
          hint: "Gond colors are vibrant and symbolic rather than strictly realistic."
        },
        {
          stepNumber: 8,
          title: "Finalize Expressive Eyes and Outlines",
          instruction: "Draw a peaceful almond eye on the deer and sharpen the main borders with clean black ink.",
          hint: "A clean outer boundary accentuates the rich inner dot tapestry."
        }
      ],
      referenceGuideSvgPath: "M160,370 C160,260 140,210 200,160 C250,120 230,60 210,30 M220,360 C230,280 280,240 310,210 C340,180 340,140 320,130 M310,135 C320,100 350,90 360,70 M335,95 C350,90 370,110 380,100"
    },
    {
      id: "yavatmal",
      cityName: "Yavatmal",
      artName: "Banjara art",
      tagline: "Nomadic Lambani Geometric Mandalas & Shimmering Mirrors",
      imagePath: "images/yavatmal.svg",
      placeholderJpgPath: "images/yavatmal.jpg",
      videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A", // Replace with your Banjara art video URL
      shortDescription: "Yavatmal is home to historic Banjara tandas where Lambani women have nurtured one of India's most vibrant nomadic art traditions for centuries. Characterized by high-voltage geometric precision, the art incorporates sacred central mirror medallions (Aina), radiating triangles, cross-stitch borders, and cowrie shell amulets designed to ward off negative spirits. Traditional artisans weave with homespun coarse cotton, dyed wool yarns, and polished metal discs. What makes Banjara art unmistakable is its fearless use of saturated neon contrasts—hot magenta, turmeric sun-yellow, deep turquoise, and desert orange—arranged in dazzling radial symmetry.",
      palette: [
        { name: "Gulabi Magenta", hex: "#DB2777", role: "Primary festive triangle infill" },
        { name: "Haldi Yellow", hex: "#FACC15", role: "Sunbeam chevron points" },
        { name: "Teal Turquoise", hex: "#0D9488", role: "Contrasting cool geometry" },
        { name: "Mirror Silver", hex: "#E2E8F0", role: "Central reflective eye" },
        { name: "Sindoor Orange", hex: "#EA580C", role: "Diagonal diamond borders" },
        { name: "Deep Charcoal", hex: "#111827", role: "Defining grid outlines" }
      ],
      teachingSteps: [
        {
          stepNumber: 1,
          title: "Establish Geometric Center Grid",
          instruction: "Locate the precise center of your canvas and prepare a warm neutral canvas representing woven khadi cotton.",
          hint: "Banjara art relies on balanced radial symmetry radiating out from the center."
        },
        {
          stepNumber: 2,
          title: "Draw Central Mirror Medallion (Aina)",
          instruction: "Draw two concentric circles at the exact center to form the protective mirror glass medallion.",
          hint: "The central round mirror acts as the anchor for the entire composition."
        },
        {
          stepNumber: 3,
          title: "Construct Cardinal Compass Triangles",
          instruction: "Draw four sharp isosceles triangles pointing outward at the top, bottom, left, and right of the circle.",
          hint: "Keep the triangular tips sharp and equidistant like a four-point star."
        },
        {
          stepNumber: 4,
          title: "Add Interlocking Diagonal Triangles",
          instruction: "Inscribe four alternating diagonal triangles between the cardinal points to create an eight-pointed mandala.",
          hint: "Maintain uniform sizing for all eight radiating triangles."
        },
        {
          stepNumber: 5,
          title: "Draw the Cowrie Shell (Kavdi) Border",
          instruction: "Draw repeating diamond and oval shapes along the outer rim representing protective cowrie shells.",
          hint: "Cowrie shells are iconic nomadic talismans of wealth and well-being."
        },
        {
          stepNumber: 6,
          title: "Inscribe Cross-Stitch Hatch Lines",
          instruction: "Add small repeating 'X' stitches and parallel zigzag chevrons inside the outer perimeter border.",
          hint: "This captures the texture of Lambani needlecraft and embroidered yarn."
        },
        {
          stepNumber: 7,
          title: "Apply High-Voltage Saturated Colors",
          instruction: "Fill alternating triangles with hot magenta pink, electric sun yellow, deep turquoise, and bright orange.",
          hint: "High-contrast juxtaposition of warm and cool tones gives Banjara art its electric energy."
        },
        {
          stepNumber: 8,
          title: "Add Silver Mirror Shimmer",
          instruction: "Fill the central circle with silver-white and add a delicate white dot highlight to simulate reflective glass.",
          hint: "The central white reflection creates the optical illusion of real glass."
        }
      ],
      referenceGuideSvgPath: "M200,200 m-45,0 a45,45 0 1,0 90,0 a45,45 0 1,0 -90,0 M200,120 L180,155 L220,155 Z M200,280 L180,245 L220,245 Z M120,200 L155,180 L155,220 Z M280,200 L245,180 L245,220 Z M140,140 L160,175 L185,150 Z M260,140 L240,175 L215,150 Z"
    },
    {
      id: "washim",
      cityName: "Washim",
      artName: "Vatsagulma art",
      tagline: "Ancient Classical Murals & Serene Meditative Lotus Motifs",
      imagePath: "images/washim.svg",
      placeholderJpgPath: "images/washim.jpg",
      videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A", // Replace with your Vatsagulma art video URL
      shortDescription: "Washim, historically known as Vatsagulma, was the illustrious royal capital of the Vakataka dynasty—the same royal patrons who created the world-famous Ajanta cave murals. Vatsagulma art embodies the sublime elegance of classical Indian court painting. Characterized by hair-thin, lyrical fluid brush contours, the art features serene profiles with elongated half-closed lotus-petal eyes (Padmapani style), graceful hand mudras, and ornate floral creepers (Haashiya). Master artists ground precious lapis lazuli for deep celestial blue, saffron pollen, sandalwood cream, and real gold leaf (Varq). What makes Vatsagulma art peerless is its gentle spiritual serenity, flowing calligraphic lines, and courtly grace.",
      palette: [
        { name: "Lapis Lazuli Blue", hex: "#1E40AF", role: "Royal drapery & divine sky" },
        { name: "Saffron Kesari", hex: "#F97316", role: "Lotus blossom & halos" },
        { name: "Sandalwood Cream", hex: "#FEF08A", role: "Skin tones & highlights" },
        { name: "Gold Leaf Shimmer", hex: "#CA8A04", role: "Jewellery & floral vines" },
        { name: "Ajanta Charcoal", hex: "#111827", role: "Fine lyrical contour lines" }
      ],
      teachingSteps: [
        {
          stepNumber: 1,
          title: "Prepare Wasli Parchment Ground",
          instruction: "Select a soft warm ivory ground resembling multi-layered handmade Wasli paper prepared with rice starch.",
          hint: "Classical miniature painting requires a smooth, luminous parchment base."
        },
        {
          stepNumber: 2,
          title: "Draw Serene Facial Profile",
          instruction: "With a fine line, sketch the gentle curving profile: high forehead, gentle aquiline nose, and compassionate lips.",
          hint: "Maintain an unbroken, flowing stroke with subtle pressure variations."
        },
        {
          stepNumber: 3,
          title: "Shape Meditative Lotus Petal Eye",
          instruction: "Draw an elongated almond eye that resembles a curving lotus leaf, slightly downcast in peaceful contemplation.",
          hint: "The upper eyelid curves gently downward, capturing the inward meditative state."
        },
        {
          stepNumber: 4,
          title: "Form Royal Topknot and Ornaments",
          instruction: "Draw the rounded royal hair bun (Jata-mukuta) crowned with delicate strings of pearls and golden combs.",
          hint: "Vakataka royal hairstyles feature voluminous braided buns with cascading curls."
        },
        {
          stepNumber: 5,
          title: "Draw Delicate Hand in Lotus Mudra",
          instruction: "Sketch long slender fingers gently cradling an open lotus flower in the classical Katakavardhana mudra.",
          hint: "The fingers curve like tender young shoots around the blossom."
        },
        {
          stepNumber: 6,
          title: "Outline the Multi-Layered Lotus Blossom",
          instruction: "Draw overlapping curved petals opening outwards from the central pod.",
          hint: "Layer outer petals behind the central cup to give depth to the sacred flower."
        },
        {
          stepNumber: 7,
          title: "Apply Lapis Lazuli and Sandalwood Tints",
          instruction: "Wash the lotus in soft saffron and pink, skin in warm sandalwood cream, and drapery in rich lapis blue.",
          hint: "Use smooth translucent washes to maintain the delicate outlines."
        },
        {
          stepNumber: 8,
          title: "Inscribe Fine Golden Vine Border (Haashiya)",
          instruction: "Frame the painting with a thin golden creeper vine with tiny buds and leaves.",
          hint: "A fine border frames the classical portrait like an ancient illuminated royal manuscript."
        }
      ],
      referenceGuideSvgPath: "M180,90 C185,110 180,130 170,140 C175,145 180,145 178,155 C170,165 175,175 165,185 M180,135 C190,132 205,138 210,145 M215,115 m-35,0 a35,35 0 1,0 70,0 a35,35 0 1,0 -70,0 M170,250 C180,240 210,230 220,210 C225,200 230,215 220,230 L190,270 M235,200 m-16,0 a16,16 0 1,0 32,0 a16,16 0 1,0 -32,0"
    },
    {
      id: "buldhana",
      cityName: "Buldhana",
      artName: "Bhil art",
      tagline: "Sacred Pithora Ritual Lore & Cascading Dot Constellations",
      imagePath: "images/buldhana.svg",
      placeholderJpgPath: "images/buldhana.jpg",
      videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A", // Replace with your Bhil art video URL
      shortDescription: "In the Satpura foothills and rural settlements of Buldhana district, the indigenous Bhil tribe preserves one of central India's oldest pictorial languages: Bhil art. Deeply tied to Pithora ritual thanksgiving, this art depicts the sacred divine horse of Baba Pithora, dancing village groups, birds, and agricultural plenty. Paintings are traditionally created on freshly prepared mud walls using chewed neem twigs as brushes, with natural dyes derived from turmeric, red clay, ground rice flour, and forest bark. What makes Bhil art truly magical is its method of storytelling: entire figures and silhouettes are filled completely with vibrant, multi-colored dots like cosmic constellations, where each dot represents a grain of harvest and a prayer for prosperity.",
      palette: [
        { name: "Pithora Horse Ochre", hex: "#D97706", role: "Sacred horse body & sun" },
        { name: "Chalk White Dot", hex: "#FFFFFF", role: "Harvest grain dot clusters" },
        { name: "Geru Terracotta", hex: "#B91C1C", role: "Earth background & saddles" },
        { name: "Forest Leaf Green", hex: "#15803D", role: "Nature sprigs & village trees" },
        { name: "Neel Indigo", hex: "#1D4ED8", role: "Contrasting constellation dots" },
        { name: "Charcoal Black", hex: "#111827", role: "Silhouette boundary lines" }
      ],
      teachingSteps: [
        {
          stepNumber: 1,
          title: "Prepare Terracotta Hut Ground",
          instruction: "Select a warm terracotta red background representing a fresh clay-and-straw smeared tribal cottage wall.",
          hint: "The red clay foundation makes white and colored dots stand out brilliantly."
        },
        {
          stepNumber: 2,
          title: "Draw the Sacred Pithora Horse Silhouette",
          instruction: "Sketch the proud arched neck, broad chest, and four sturdy legs of the sacred horse.",
          hint: "Bhil horses have simplified, joyful silhouettes with high arched necks and perky ears."
        },
        {
          stepNumber: 3,
          title: "Add the Sweeping Flowing Tail and Mane",
          instruction: "Draw an energetic flowing tail and short upright mane strokes along the crest of the neck.",
          hint: "Dynamic tail lines give the divine steed a sense of joyful movement."
        },
        {
          stepNumber: 4,
          title: "Outline the Auspicious Sun and Tree of Abundance",
          instruction: "Place a circular sun in the sky and a stylised branching tree with round leaves beside the horse.",
          hint: "Bhil paintings always celebrate the harmony between domestic animals and wilderness."
        },
        {
          stepNumber: 5,
          title: "Fill the Horse Body with Solid Base Ochre",
          instruction: "Apply an even golden ochre fill inside the horse silhouette before beginning the dot work.",
          hint: "A solid undercoat provides the foundation for contrasting dot constellations."
        },
        {
          stepNumber: 6,
          title: "Apply Signature Bhil Multi-Color Dot Clusters",
          instruction: "Select the Dots tool and stamp multi-colored rows of white, blue, and green dots filling every section of the animal.",
          hint: "In Bhil tradition, every dot is a seed of grain and a blessing of abundance."
        },
        {
          stepNumber: 7,
          title: "Decorate the Saddle and Sacred Reins",
          instruction: "Paint decorative triangular saddlecloth patterns and ornamental bridle ropes on the horse.",
          hint: "Use contrasting white and red chevrons along the reins."
        },
        {
          stepNumber: 8,
          title: "Finalize High-Contrast Outline Definition",
          instruction: "Sharpen the perimeter with clean black or dark brown lines so the dotted figure shines with vibrant clarity.",
          hint: "Sharp definition makes the dotted horse look festive and celebratory."
        }
      ],
      referenceGuideSvgPath: "M140,260 C130,220 140,170 170,140 C190,120 220,110 240,110 C245,120 250,140 240,150 C220,170 210,190 200,230 L280,230 C310,230 330,250 330,280 L330,340 M170,260 L170,350 M210,260 L210,350 M300,280 L300,350 M320,280 L320,350 M330,240 C350,220 370,240 370,270"
    }
  ],

  // Other Vidarbha Cities (Shown as "Coming soon" and non-clickable in dropdown)
  comingSoonCities: [
    {
      id: "wardha",
      cityName: "Wardha",
      artName: "Sevagram Mud Art & Khadi Motifs",
      status: "Coming soon"
    },
    {
      id: "bhandara",
      cityName: "Bhandara",
      artName: "Brass Engraving & Riverine Folk Art",
      status: "Coming soon"
    },
    {
      id: "gondia",
      cityName: "Gondia",
      artName: "Rice Husk & Bamboo Weave Craft",
      status: "Coming soon"
    },
    {
      id: "gadchiroli",
      cityName: "Gadchiroli",
      artName: "Pardhan Forest Spirits Art",
      status: "Coming soon"
    }
  ]
};

// Node.js module export support if loaded in backend
if (typeof module !== 'undefined' && module.exports) {
  module.exports = KALA_GURU_DATA;
}
