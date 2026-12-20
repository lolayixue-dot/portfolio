/* ============================================================
   DATOS DEL PORTFOLIO — edita aquí proyectos, textos y contacto
   - La portada es la imagen 1 de cada carpeta (assets/proyectos/<slug>/1.webp)
   - El resto de imágenes se usan en el hover y en la página del proyecto.
   - Para añadir/quitar fotos: edita la lista `imgs` (src, ancho, alto).
   - desc: null  -> se muestra "Descripción pendiente" (texto por aprobar).
   - meta: 'año, técnicas' (pie de la galería)
   - gallery: 'masonry' (dos columnas) | 'masonry3' (tres columnas) | [2,1,3...] (imágenes por fila, editorial)
   - also: ['ilustracion'] -> el proyecto aparece también en esa categoría
   - cover: n -> usa la imagen n como miniatura (por defecto la 1)
   - noHover: true -> la miniatura no cambia de foto al pasar el ratón
   ============================================================ */
const CONTACT = { email: 'lolayixue@gmail.com', instagram: 'https://www.instagram.com/lolayixue/' };

/* Envío del formulario de contacto (servicio FormSubmit, sin claves en el código).
   Si prefieres Formspree, pega aquí tu endpoint: 'https://formspree.io/f/XXXXXXXX'.
   Déjalo vacío ('') para desactivar el envío: el formulario avisará de que no está configurado. */
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/lolayixue@gmail.com';   // p. ej. 'hola@tudominio.com' y 'https://instagram.com/usuario'
const CATS = { fotografia: 'Fotografía', diseno: 'Diseño', ilustracion: 'Ilustración' };
const IMG = (slug, list) => list.map((d, i) => ({ src: `assets/proyectos/${slug}/${i + 1}.webp`, w: d[0], h: d[1] }));
const PROJECTS = [
  { slug: 'foto-fija', meta: "2026, Canon EOS 100D", title: "Foto fija", cat: 'fotografia', home: false, desc: "Realicé fotografías en un spot publicitario de Healthy Poke durante mis prácticas en El Destino Producciones",
    gallery: "masonry3", imgs: (l => { [l[2], l[3]] = [l[3], l[2]]; return l; })(IMG('foto-fija', [[1900,1266],[1900,1266],[1900,1266],[1266,1900],[1900,1266]])) },
  { slug: 'conciertos', meta: "2026, Canon EOS 100D", title: "Conciertos", cat: 'fotografia', home: true, desc: "En mi tiempo libre hago fotografías de conciertos a grupos que están empezando en el mundo de la música.",
    gallery: "masonry3", imgs: IMG('conciertos', [[1900,1267],[1267,1900],[1900,1267],[1900,1267]]) },
  { slug: 'carrousel-analogico', meta: "Canon 38 mm Prima 5", title: "Carrousel analógico", cat: 'fotografia', home: false, desc: "En mi tiempo libre hago fotografías con una cámara analógica.",
    gallery: [2, 1], imgs: IMG('carrousel-analogico', [[1818,1228],[1900,1267],[1600,1200]]) },
  { slug: 'bodegon', meta: "2025, Canon EOS 100D", title: "Bodegón", cat: 'fotografia', home: true, desc: "Esta fotografía muestra un bodegón con objetos cotidianos y que no tienen nada que ver entre ellos. Son objetos casuales, incluso inútiles o residuales. Este bodegón muestra el desorden mental de alguien a través de los objetos que puedes ver tirados por su habitación.",
    gallery: [1], imgs: IMG('bodegon', [[1900,1267]]) },
  { slug: 'festival-cine', meta: "2026, Adobe Illustrator, Adobe After Effects", title: "Festival de Cine Independiente", cat: 'diseno', home: true, desc: "Realicé un branding para un festival de cine en Madrid, basándome en un módulo flexible basado en 4 CDs situados juntos, como una retícula. La información está enmarcada en rectángulos como si estuviese subrayada, inspirado en los carteles que muestran los géneros de películas en los videoclubs.",
    gallery: [2, 2], imgs: IMG('festival-cine', [[1900,1425],[1900,1425],[1900,1267],[1900,1425]]) },
  { slug: 'flexible-visual-system', meta: "2025, Adobe Illustrator, Adobe Photoshop", title: "Flexible Visual System", cat: 'diseno', home: false, desc: "Creación de carteles con un Flexible Visual System basado en retículas que crean cruces católicas.",
    gallery: [1, 2], imgs: IMG('flexible-visual-system', [[1900,1425],[1900,1267],[1900,1267]]) },
  { slug: 'infografia', meta: "2026, Procreate, Adobe Illustrator", title: "Infografía", cat: 'diseno', home: true, desc: "Realicé una lámina infográfica de una enciclopedia de los Smiskis, simulando una ficha técnica.",
    gallery: [1], imgs: IMG('infografia', [[1900,1344]]) },
  { slug: 'editorial-fotografica', meta: "2025, Canon EOS 100D, Adobe Illustrator", title: "Editorial fotográfica", cat: 'diseno', home: true, desc: "En este trabajo realicé una serie de fotografías explicando distintos fundamentos del diseño gráfico. Cada fotografía materializa su fundamento correspondiente. Se trata de una sesión en un mismo espacio y con un mismo personaje, el cual lleva a cabo o ayuda al espectador a entender los fundamentos del diseño gráfico. Hice las fotografías, las edité y añadí el título. Funciona a modo de cartel, portada de revista o simplemente como fotografía.",
    gallery: "masonry3", imgs: IMG('editorial-fotografica', [[1344,1900],[1344,1900],[1344,1900],[1344,1900],[1344,1900],[1344,1900]]) },
  { slug: 'fanzine', meta: "2025, Procreate, Adobe Illustrator", title: "Fanzine", cat: 'diseno', also: ['ilustracion'], noHover: true, home: true, desc: "En mi primer fanzine hice la receta de las croquetas de mi madre. En él narro los pasos para hacer las míticas croquetas de Pepa. Desde siempre me encantaron las croquetas y en mi infancia, al menos una vez al año las hacía con mi madre. Esto rememora los mejores momentos de mi infancia y me trae a un lugar seguro.\n\nEl fanzine trata cuatro temas distintos: la receta de las croquetas, como principal tema, ya que debe servir su función como libro de recetas; el lenguaje arquitectónico a lo largo del fanzine, mostrando la faceta profesional de mi madre; el amor y cariño, reflejados en el estilo de ilustración y lenguaje escrito.",
    gallery: [2], imgs: IMG('fanzine', [[1339,1900],[839,595]]) },
  { slug: 'cartel-social', meta: "2025, Adobe Illustrator", title: "Cartel social", cat: 'diseno', home: true, desc: "Para este trabajo decidí abarcar una problemática social muy cercana a mí y con la que estoy familiarizada. Se trata de la pérdida del gallego entre la población de Galicia. Esta problemática engloba muchos otros temas como el desprestigio de la lengua, su desuso, los prejuicios lingüísticos, la diglosia o la falta de sentimiento nacionalismo gallego.",
    gallery: "masonry", imgs: IMG('cartel-social', [[842,1191]]) },
  { slug: 'canal-digital', meta: "2026, Adobe After Effects, Adobe Illustrator", title: "Canal Digital", cat: 'diseno', noHover: true, home: false, desc: "Realicé un branding para una plataforma de aprendizaje online, que tiene podcast, cursos, talleres, etc. Se llama Trapalladas, una palabra en gallego que significa: cosa mal hecha, sin cuidado, valor ni arte. Elegí este adjetivo para darle la vuelta y cambiar su significado negativo. También está ligado a la temática del canal digital, ya que hace alusión a las manualidades y el proceso creativo caótico. Todo el banding gira en torno al mundo del collage y a los batiburrillos de cosas.",
    gallery: "masonry3", imgs: IMG('canal-digital', [[1900,964],[1900,636],[1900,1894],[1900,1267]]),
    videos: ['assets/proyectos/canal-digital/video/1.mp4','assets/proyectos/canal-digital/video/2.mp4','assets/proyectos/canal-digital/video/3.mp4'] },
  { slug: 'branding', meta: "2026, Adobe Illustrator, Adobe Photoshop", title: "Branding", cat: 'diseno', cover: 6, noHover: true, home: false, desc: "Realicé una marca de mosto natural, creando el mundo gráfico y campañas en Redes Sociales. La marca intenta acercar el mosto a las personas jóvenes.",
    gallery: [3, 3], imgs: IMG('branding', [[1344,1900],[1344,1900],[1344,1900],[1344,1900],[989,1900],[1900,1069]]) },
  { slug: 'carteles-teatro', meta: "2025, Rotuladores de alcohol, Micron 05, Adobe Illustrator", title: "Carteles Teatro", cat: 'diseno', also: ['ilustracion'], home: false, desc: "Realicé tres carteles de teatro ficticios para tres obras distintas de Javier Ambrossi y Javier Calvo. Dichos carteles siguen la misma estética para que haya continuidad y hagan sensación de unidad. Cada cartel cuenta con una ilustración de un objeto que caracteriza la trama de la serie o película. También, tienen los mismos bloques de información y su paleta de colores que combinan a la perfección.",
    gallery: [3], imgs: IMG('carteles-teatro', [[1330,1900],[1330,1900],[1330,1900]]) },
  { slug: 'karavana', meta: "2022, Rotuladores y lápices de colores", title: "Karavana", cat: 'ilustracion', home: false, desc: "Creación de una portada y contraportada ilustrada para el disco \"Muertos en la disco\" de Karavana.",
    gallery: [1], imgs: IMG('karavana', [[905,467]]) }
];

// Orden de los destacados en la homepage (ordenado para equilibrar las tres columnas)
const HOME_ORDER = ['bodegon','cartel-social','fanzine','conciertos','infografia','editorial-fotografica','festival-cine'];
// Orden de los proyectos dentro de cada categoría (si una categoría no aparece aquí, se usa el orden de PROJECTS)
const CAT_ORDER = {
  diseno: ['branding','cartel-social','carteles-teatro','canal-digital','editorial-fotografica','festival-cine','fanzine','flexible-visual-system','infografia'],
  ilustracion: ['karavana','fanzine','carteles-teatro']
};
