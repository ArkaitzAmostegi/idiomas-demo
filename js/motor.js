// Lo que cambia de un curso a otro en el motor común (../comun/js). Se carga el primero
const MOTOR = {
  curso: 'castellano-ingles', idioma: 'en', repaso: 'Big review', paresOido: true, partirBarras: true,
  conArticulo: k => /^(a|an) \S/.test(k),
  articulos: () => ['a', 'an'],
  pronombres: () => CONJUGAR.pronombres,
  colorArticulo: () => '',
};
