// No app instalado, a abertura usa a altura real do aparelho: o iPhone muda a altura da página enquanto abre e o logo pulava.
if((navigator.standalone||matchMedia('(display-mode:standalone)').matches)&&innerHeight>innerWidth)document.documentElement.style.setProperty('--alt',Math.max(screen.height,screen.width)+'px');
