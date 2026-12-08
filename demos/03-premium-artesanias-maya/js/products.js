/* =========================================================
   Artesanías Maya — Catálogo de 40 productos ficticios
   Cada producto incluye nombre y descripción en español e inglés.
   ========================================================= */
window.PRODUCTOS = [
  /* ---------------- TEXTILES (14) ---------------- */
  {
    id: 1, categoria: "textiles", precio: 850, imagen: "img/textil-2.svg", origen: "Santiago Atitlán, Sololá", destacado: true,
    nombre: { es: "Huipil de Santiago Atitlán", en: "Santiago Atitlán Huipil" },
    descripcion: {
      es: "Huipil bordado a mano con motivos florales y aves. Una prenda ceremonial convertida en pieza de colección, con meses de trabajo detrás.",
      en: "Hand-embroidered huipil with floral and bird motifs. A ceremonial garment turned collectible piece, with months of work behind it."
    }
  },
  {
    id: 2, categoria: "textiles", precio: 620, imagen: "img/textil-1.svg", origen: "Chichicastenango, Quiché", destacado: false,
    nombre: { es: "Blusa bordada de Chichicastenango", en: "Chichicastenango Embroidered Blouse" },
    descripcion: {
      es: "Blusa de algodón con bordado denso en hilos de colores. El diseño varía según la familia que la teje y no se repite.",
      en: "Cotton blouse with dense embroidery in colorful threads. The design varies by the family that weaves it and is never repeated."
    }
  },
  {
    id: 3, categoria: "textiles", precio: 380, imagen: "img/textil-1.svg", origen: "San Antonio Aguas Calientes, Sacatepéquez", destacado: false,
    nombre: { es: "Perraje de algodón", en: "Cotton Perraje Shawl" },
    descripcion: {
      es: "Paño multiusos tejido en telar de cintura. Sirve como chal, mantel o envoltorio para cargar objetos.",
      en: "Versatile cloth woven on a backstrap loom. Use it as a shawl, tablecloth or wrap for carrying objects."
    }
  },
  {
    id: 4, categoria: "textiles", precio: 220, imagen: "img/textil-3.svg", origen: "Momostenango, Totonicapán", destacado: false,
    nombre: { es: "Faja tejida de Momostenango", en: "Momostenango Woven Belt" },
    descripcion: {
      es: "Faja de cintura con franjas rojas y azules. Se usa para sujetar el corte típico y también como cinturón.",
      en: "Waist belt with red and blue stripes. Worn to hold the traditional skirt and also used as a belt."
    }
  },
  {
    id: 5, categoria: "textiles", precio: 450, imagen: "img/textil-1.svg", origen: "Quetzaltenango", destacado: true,
    nombre: { es: "Chal de lana de Quetzaltenango", en: "Quetzaltenango Wool Shawl" },
    descripcion: {
      es: "Chal tejido en telar con lana de oveja y tintes de tonos tierra. Abriga sin pesar y gana suavidad con el uso.",
      en: "Loom-woven shawl made with sheep wool and earth-toned dyes. Warm without weight and gets softer with use."
    }
  },
  {
    id: 6, categoria: "textiles", precio: 280, imagen: "img/textil-4.svg", origen: "Totonicapán", destacado: false,
    nombre: { es: "Bolsa tzute de Totonicapán", en: "Totonicapán Tzute Bag" },
    descripcion: {
      es: "Bolsa de algodón tejida con asas de cuero. Suficiente para el mercado, la playa o el día a día.",
      en: "Woven cotton bag with leather handles. Roomy enough for the market, the beach or everyday use."
    }
  },
  {
    id: 7, categoria: "textiles", precio: 390, imagen: "img/textil-2.svg", origen: "Chichicastenango, Quiché", destacado: false,
    nombre: { es: "Camisa maya de hombre", en: "Maya Men's Shirt" },
    descripcion: {
      es: "Camisa de manta con bordado en el pecho y manga corta. Corte holgado, pensado para clima cálido.",
      en: "Cotton shirt with chest embroidery and short sleeves. Relaxed fit designed for warm weather."
    }
  },
  {
    id: 8, categoria: "textiles", precio: 180, imagen: "img/textil-1.svg", origen: "Sololá", destacado: false,
    nombre: { es: "Cojín bordado de Sololá", en: "Sololá Embroidered Cushion" },
    descripcion: {
      es: "Funda de cojín de 45 × 45 cm con bordado geométrico. Cierre oculto y forro interior de algodón.",
      en: "45 × 45 cm cushion cover with geometric embroidery. Hidden zipper and cotton lining."
    }
  },
  {
    id: 9, categoria: "textiles", precio: 340, imagen: "img/textil-3.svg", origen: "San Juan La Laguna, Sololá", destacado: false,
    nombre: { es: "Mantel de algodón", en: "Cotton Tablecloth" },
    descripcion: {
      es: "Mantel tejido en tonos naturales, ideal para seis personas. Teñido con tintes de origen vegetal.",
      en: "Tablecloth woven in natural tones, ideal for six people. Dyed with plant-based pigments."
    }
  },
  {
    id: 10, categoria: "textiles", precio: 95, imagen: "img/textil-3.svg", origen: "Santiago Atitlán, Sololá", destacado: false,
    nombre: { es: "Cinta tejida para el cabello", en: "Woven Hair Ribbon" },
    descripcion: {
      es: "Cinta angosta tejida a mano, de 1.5 metros. Se puede usar en el cabello, la muñeca o como detalle de regalo.",
      en: "Narrow handwoven ribbon, 1.5 meters long. Wear it in your hair, on your wrist or as a gift detail."
    }
  },
  {
    id: 11, categoria: "textiles", precio: 520, imagen: "img/textil-4.svg", origen: "Nahualá, Sololá", destacado: false,
    nombre: { es: "Mochila de telar de cintura", en: "Backstrap Loom Backpack" },
    descripcion: {
      es: "Mochila robusta con bolsillo interior y correas ajustables. Tejida en una sola pieza sobre telar de cintura.",
      en: "Sturdy backpack with an inside pocket and adjustable straps. Woven in one piece on a backstrap loom."
    }
  },
  {
    id: 12, categoria: "textiles", precio: 780, imagen: "img/textil-2.svg", origen: "Todos Santos Cuchumatán, Huehuetenango", destacado: false,
    nombre: { es: "Tapiz de figuras mayas", en: "Maya Figure Tapestry" },
    descripcion: {
      es: "Tapiz decorativo con figuras geométricas y colores intensos. Incluye una varilla de madera para colgar.",
      en: "Decorative tapestry with geometric figures and bold colors. Includes a wooden rod for hanging."
    }
  },
  {
    id: 13, categoria: "textiles", precio: 160, imagen: "img/textil-1.svg", origen: "San Antonio Aguas Calientes, Sacatepéquez", destacado: false,
    nombre: { es: "Servilletas bordadas (juego de 4)", en: "Embroidered Napkins (Set of 4)" },
    descripcion: {
      es: "Cuatro servilletas de algodón con borde bordado a mano. Lavables a máquina en ciclo suave.",
      en: "Four cotton napkins with hand-embroidered edges. Machine washable on a gentle cycle."
    }
  },
  {
    id: 14, categoria: "textiles", precio: 690, imagen: "img/textil-2.svg", origen: "Momostenango, Totonicapán", destacado: false,
    nombre: { es: "Poncho de lana", en: "Wool Poncho" },
    descripcion: {
      es: "Poncho tejido en telar con lana peinada. Un solo tamaño, con caída amplia y capucha opcional.",
      en: "Loom-woven poncho in combed wool. One size with a generous drape and optional hood."
    }
  },

  /* ---------------- CERÁMICA (13) ---------------- */
  {
    id: 15, categoria: "ceramica", precio: 260, imagen: "img/ceramica-1.svg", origen: "Chinautla, Guatemala", destacado: true,
    nombre: { es: "Plato decorativo de Chinautla", en: "Chinautla Decorative Plate" },
    descripcion: {
      es: "Plato de barro modelado y pintado a mano con motivos tradicionales. Para colgar o exhibir en una repisa.",
      en: "Clay plate shaped and painted by hand with traditional motifs. Hang it or display it on a shelf."
    }
  },
  {
    id: 16, categoria: "ceramica", precio: 140, imagen: "img/ceramica-2.svg", origen: "Chinautla, Guatemala", destacado: false,
    nombre: { es: "Taza de barro", en: "Clay Mug" },
    descripcion: {
      es: "Taza de 300 ml, cómoda para café o atol. Cada pieza tiene variaciones de color por la cocción.",
      en: "300 ml mug, comfortable for coffee or atol. Each piece has color variations from firing."
    }
  },
  {
    id: 17, categoria: "ceramica", precio: 320, imagen: "img/ceramica-3.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Jarra de cerámica azul", en: "Blue Ceramic Pitcher" },
    descripcion: {
      es: "Jarra vidriada de un litro con asa torneada. Apta para agua, limonada o como florero.",
      en: "One-liter glazed pitcher with a turned handle. Suitable for water, lemonade or as a vase."
    }
  },
  {
    id: 18, categoria: "ceramica", precio: 110, imagen: "img/ceramica-1.svg", origen: "Chinautla, Guatemala", destacado: false,
    nombre: { es: "Figurita de ángel de barro", en: "Clay Angel Figurine" },
    descripcion: {
      es: "Figura de ángel de 12 cm, moldeada y pintada a mano. Un detalle sencillo para regalar.",
      en: "12 cm angel figure, shaped and painted by hand. A simple detail to give as a gift."
    }
  },
  {
    id: 19, categoria: "ceramica", precio: 480, imagen: "img/ceramica-4.svg", origen: "Rabinal, Baja Verapaz", destacado: false,
    nombre: { es: "Cuenca maya pintada", en: "Painted Maya Bowl" },
    descripcion: {
      es: "Cuenca decorativa con glifos y grecas pintadas a pincel. Inspirada en piezas arqueológicas mayas.",
      en: "Decorative bowl with hand-painted glyphs and geometric bands. Inspired by Maya archaeological pieces."
    }
  },
  {
    id: 20, categoria: "ceramica", precio: 560, imagen: "img/ceramica-1.svg", origen: "Chinautla, Guatemala", destacado: false,
    nombre: { es: "Incensario ceremonial", en: "Ceremonial Incense Burner" },
    descripcion: {
      es: "Incensario de barro con tapa y perforaciones. Para copal, mirra o simplemente como objeto decorativo.",
      en: "Clay incense burner with a lid and vents. For copal, myrrh or simply as a decorative object."
    }
  },
  {
    id: 21, categoria: "ceramica", precio: 180, imagen: "img/ceramica-2.svg", origen: "San Juan del Obispo, Sacatepéquez", destacado: false,
    nombre: { es: "Tazón de barro vidriado", en: "Glazed Clay Bowl" },
    descripcion: {
      es: "Tazón de 15 cm de diámetro con vidriado verde oliva. Ideal para fruta o para servir sopa.",
      en: "15 cm diameter bowl with an olive-green glaze. Ideal for fruit or serving soup."
    }
  },
  {
    id: 22, categoria: "ceramica", precio: 240, imagen: "img/ceramica-3.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Florero de terracota", en: "Terracotta Vase" },
    descripcion: {
      es: "Florero de terracota sin vidriar, de 22 cm de alto. Su textura mate combina con flores secas o frescas.",
      en: "Unglazed terracotta vase, 22 cm tall. Its matte texture pairs well with dried or fresh flowers."
    }
  },
  {
    id: 23, categoria: "ceramica", precio: 520, imagen: "img/ceramica-2.svg", origen: "San Juan del Obispo, Sacatepéquez", destacado: true,
    nombre: { es: "Set de 4 tazas de barro", en: "Set of 4 Clay Mugs" },
    descripcion: {
      es: "Cuatro tazas de 300 ml con vidriado artesanal. Cada una tiene un tono ligeramente distinto.",
      en: "Four 300 ml mugs with an artisan glaze. Each one has a slightly different tone."
    }
  },
  {
    id: 24, categoria: "ceramica", precio: 430, imagen: "img/ceramica-4.svg", origen: "Chichicastenango, Quiché", destacado: false,
    nombre: { es: "Máscara decorativa", en: "Decorative Mask" },
    descripcion: {
      es: "Máscara de cerámica con pigmentos naturales. Inspirada en las danzas tradicionales del altiplano.",
      en: "Ceramic mask with natural pigments. Inspired by the traditional dances of the highlands."
    }
  },
  {
    id: 25, categoria: "ceramica", precio: 290, imagen: "img/ceramica-1.svg", origen: "Chinautla, Guatemala", destacado: false,
    nombre: { es: "Olla de barro tradicional", en: "Traditional Clay Pot" },
    descripcion: {
      es: "Olla de barro de 3 litros para cocinar o decorar. Requiere curado antes del primer uso.",
      en: "Three-liter clay pot for cooking or decoration. Requires seasoning before first use."
    }
  },
  {
    id: 26, categoria: "ceramica", precio: 210, imagen: "img/ceramica-4.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Placa con glifo maya", en: "Maya Glyph Plaque" },
    descripcion: {
      es: "Placa de cerámica de 20 cm con un glifo maya en relieve. Incluye base de madera para escritorio.",
      en: "20 cm ceramic plaque with a Maya glyph in relief. Includes a wooden stand for a desk."
    }
  },
  {
    id: 27, categoria: "ceramica", precio: 150, imagen: "img/ceramica-3.svg", origen: "San Juan del Obispo, Sacatepéquez", destacado: false,
    nombre: { es: "Campana de viento de cerámica", en: "Ceramic Wind Chime" },
    descripcion: {
      es: "Campana de viento de cinco tubos cerámicos. Sonido suave para terraza o jardín.",
      en: "Wind chime with five ceramic tubes. A soft sound for a terrace or garden."
    }
  },

  /* ---------------- JOYERÍA (13) ---------------- */
  {
    id: 28, categoria: "joyeria", precio: 1200, imagen: "img/joyeria-2.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: true,
    nombre: { es: "Collar de jade", en: "Jade Necklace" },
    descripcion: {
      es: "Collar de jade guatemalteco con cadena de plata 0.925. Piedra central de 2.5 cm tallada a mano.",
      en: "Guatemalan jade necklace with a 0.925 silver chain. Hand-carved 2.5 cm center stone."
    }
  },
  {
    id: 29, categoria: "joyeria", precio: 450, imagen: "img/joyeria-1.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Aretes de plata con jade", en: "Silver and Jade Earrings" },
    descripcion: {
      es: "Aretes de plata con gotas de jade verde. Cierre de gancho y acabado pulido a mano.",
      en: "Silver earrings with green jade drops. Hook closure and hand-polished finish."
    }
  },
  {
    id: 30, categoria: "joyeria", precio: 90, imagen: "img/joyeria-4.svg", origen: "Chichicastenango, Quiché", destacado: false,
    nombre: { es: "Pulsera tejida de colores", en: "Colorful Woven Bracelet" },
    descripcion: {
      es: "Pulsera tejida con hilos de algodón y cierre ajustable. Colores intensos inspirados en los huipiles.",
      en: "Cotton thread bracelet with an adjustable closure. Bold colors inspired by huipiles."
    }
  },
  {
    id: 31, categoria: "joyeria", precio: 380, imagen: "img/joyeria-1.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Anillo de plata maya", en: "Maya Silver Ring" },
    descripcion: {
      es: "Anillo de plata 0.925 con grabado de grecas mayas. Disponible en tallas 5 a 9.",
      en: "0.925 silver ring engraved with Maya geometric patterns. Available in sizes 5 to 9."
    }
  },
  {
    id: 32, categoria: "joyeria", precio: 240, imagen: "img/joyeria-3.svg", origen: "San Martín Jilotepeque, Chimaltenango", destacado: false,
    nombre: { es: "Dije de obsidiana", en: "Obsidian Pendant" },
    descripcion: {
      es: "Dije de obsidiana negra pulida, de 3 cm, con cadena de algodón encerado. Piedra volcánica local.",
      en: "Polished black obsidian pendant, 3 cm, with a waxed cotton cord. Local volcanic stone."
    }
  },
  {
    id: 33, categoria: "joyeria", precio: 180, imagen: "img/joyeria-4.svg", origen: "Cobán, Alta Verapaz", destacado: false,
    nombre: { es: "Collar de semillas", en: "Seed Necklace" },
    descripcion: {
      es: "Collar de semillas naturales y chaquiras. Liviano, colorido y con cierre ajustable.",
      en: "Necklace made with natural seeds and beads. Lightweight, colorful and adjustable."
    }
  },
  {
    id: 34, categoria: "joyeria", precio: 160, imagen: "img/joyeria-4.svg", origen: "Livingston, Izabal", destacado: false,
    nombre: { es: "Aretes de concha", en: "Shell Earrings" },
    descripcion: {
      es: "Aretes de concha marina pulida con detalles de plata. Hechos por artesanos garífunas.",
      en: "Polished seashell earrings with silver details. Made by Garifuna artisans."
    }
  },
  {
    id: 35, categoria: "joyeria", precio: 520, imagen: "img/joyeria-2.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Pulsera de jade", en: "Jade Bracelet" },
    descripcion: {
      es: "Pulsera de jade verde con broche de plata. Cuentas de 8 mm ensartadas a mano.",
      en: "Green jade bracelet with a silver clasp. Hand-strung 8 mm beads."
    }
  },
  {
    id: 36, categoria: "joyeria", precio: 680, imagen: "img/joyeria-1.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: true,
    nombre: { es: "Anillo de jade", en: "Jade Ring" },
    descripcion: {
      es: "Anillo de jade con banda de plata 0.925. La piedra se selecciona y talla una por una.",
      en: "Jade ring with a 0.925 silver band. Each stone is selected and carved individually."
    }
  },
  {
    id: 37, categoria: "joyeria", precio: 390, imagen: "img/joyeria-3.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Dije de jade con cadena", en: "Jade Pendant with Chain" },
    descripcion: {
      es: "Dije de jade en forma de hoja con cadena de plata de 45 cm. Un regalo pequeño y significativo.",
      en: "Leaf-shaped jade pendant with a 45 cm silver chain. A small and meaningful gift."
    }
  },
  {
    id: 38, categoria: "joyeria", precio: 320, imagen: "img/joyeria-1.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Aretes largos de plata", en: "Long Silver Earrings" },
    descripcion: {
      es: "Aretes largos de plata 0.925 con textura martillada. Livianos, de 6 cm de largo.",
      en: "Long 0.925 silver earrings with a hammered texture. Lightweight, 6 cm long."
    }
  },
  {
    id: 39, categoria: "joyeria", precio: 750, imagen: "img/joyeria-2.svg", origen: "Antigua Guatemala, Sacatepéquez", destacado: false,
    nombre: { es: "Brazalete de plata", en: "Silver Cuff Bracelet" },
    descripcion: {
      es: "Brazalete rígido de plata 0.925 con grabados geométricos. Ajustable a muñeca mediana.",
      en: "Rigid 0.925 silver cuff bracelet with geometric engravings. Adjustable to a medium wrist."
    }
  },
  {
    id: 40, categoria: "joyeria", precio: 950, imagen: "img/joyeria-4.svg", origen: "Cobán, Alta Verapaz", destacado: false,
    nombre: { es: "Collar de ámbar", en: "Amber Necklace" },
    descripcion: {
      es: "Collar de ámbar de Chiapas, con cuentas irregulares y cierre de plata. Cada cuenta tiene un tono único.",
      en: "Chiapas amber necklace with irregular beads and a silver clasp. Every bead has a unique tone."
    }
  }
];

/* Utilidades básicas del catálogo, disponibles para el resto de scripts */
window.buscarProducto = function (id) {
  return window.PRODUCTOS.find(function (producto) {
    return String(producto.id) === String(id);
  });
};

window.productosPorCategoria = function (categoria) {
  if (!categoria || categoria === "todas") return window.PRODUCTOS.slice();
  return window.PRODUCTOS.filter(function (producto) {
    return producto.categoria === categoria;
  });
};
