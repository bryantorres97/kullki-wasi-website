// Fotografía provisional: de Unsplash o del material de marca (ver docs/IMAGE-CREDITS.md). Se reemplaza por fotos
// propias de socios antes del lanzamiento; los componentes consumen solo estas claves.

import heroMujerTrajeAndino from "../../public/images/unsplash/hero-mujer-traje-andino.webp";
import heroComercianteTextiles from "../../public/images/unsplash/hero-comerciante-textiles.webp";
import heroLaderaAndinaCultivo from "../../public/images/unsplash/hero-ladera-andina-cultivo.webp";
import nosotrosMadreEHija from "../../public/images/unsplash/nosotros-madre-e-hija.webp";
import nosotrosFamiliaParamo from "../../public/images/unsplash/nosotros-familia-paramo.webp";
import nosotrosAdultaMayor from "../../public/images/unsplash/nosotros-adulta-mayor.webp";
import productoAgricultorMaiz from "../../public/images/unsplash/producto-agricultor-maiz.webp";
import productoCampoCultivos from "../../public/images/unsplash/producto-campo-cultivos.webp";
import productoEmprendedorComedor from "../../public/images/unsplash/producto-emprendedor-comedor.webp";
import productoTiendaBarrio from "../../public/images/unsplash/producto-tienda-barrio.webp";
import educacionManosTejido from "../../public/images/unsplash/educacion-manos-tejido.webp";
import educacionMercadoGranos from "../../public/images/unsplash/educacion-mercado-granos.webp";
import agenciasBienvenida from "../../public/images/brand-photos/agencias-bienvenida.webp";
import ahorroFamiliaAlcancia from "../../public/images/brand-photos/ahorro-familia-alcancia.webp";

export const PHOTOS = {
  heroMujerTrajeAndino: {
    src: heroMujerTrajeAndino,
    alt: "Mujer con blusa bordada y collares tradicionales andinos",
    author: "Victor Sauca",
  },
  heroComercianteTextiles: {
    src: heroComercianteTextiles,
    alt: "Comerciante atendiendo su puesto de textiles en un mercado",
    author: "Sheila C",
  },
  heroLaderaAndinaCultivo: {
    src: heroLaderaAndinaCultivo,
    alt: "Ladera andina verde con una parcela recién arada",
    author: "Jaime Serrano",
  },
  nosotrosMadreEHija: {
    src: nosotrosMadreEHija,
    alt: "Madre e hija sonriendo abrazadas",
    author: "Jhon David",
  },
  nosotrosFamiliaParamo: {
    src: nosotrosFamiliaParamo,
    alt: "Mujer y niño caminando por el páramo",
    author: "Azzedine Rouichi",
  },
  nosotrosAdultaMayor: {
    src: nosotrosAdultaMayor,
    alt: "Mujer adulta mayor con sombrero adornado y chal",
    author: "Alberto Lung",
  },
  productoAgricultorMaiz: {
    src: productoAgricultorMaiz,
    alt: "Agricultor caminando entre plantas de maíz",
    author: "Andres Medina",
  },
  productoCampoCultivos: {
    src: productoCampoCultivos,
    alt: "Campo de cultivos con montañas al fondo",
    author: "Andres Medina",
  },
  productoEmprendedorComedor: {
    src: productoEmprendedorComedor,
    alt: "Hombre con sombrero sonriendo en su comedor",
    author: "Timothy Cohen",
  },
  productoTiendaBarrio: {
    src: productoTiendaBarrio,
    alt: "Vendedora en su puesto de bebidas y snacks",
    author: "Darya Luganskaya",
  },
  educacionManosTejido: {
    src: educacionManosTejido,
    alt: "Manos tejiendo fibra de paja",
    author: "Wei-Cheng Wu",
  },
  /** Material de marca de la cooperativa (`resources/images/ahorro hormiguita cover.jpg`). */
  ahorroFamiliaAlcancia: {
    src: ahorroFamiliaAlcancia,
    alt: "Manos que meten una moneda en una alcancía verde",
    author: "Kullki Wasi",
  },
  /** Material de marca (`resources/images/1738956037994_slider 2024-15.jpg`, sin el texto). */
  agenciasBienvenida: {
    src: agenciasBienvenida,
    alt: "Asesora de Kullki Wasi con blusa bordada y collares tradicionales, en gesto de bienvenida",
    author: "Kullki Wasi",
  },
  educacionMercadoGranos: {
    src: educacionMercadoGranos,
    alt: "Sacos de granos y especias en un mercado",
    author: "Andrea Leon",
  },
} as const;

export type PhotoKey = keyof typeof PHOTOS;
