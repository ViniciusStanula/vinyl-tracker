import Link from "next/link";

const A = ({ slug, children }: { slug: string; children: React.ReactNode }) => (
  <Link href={`/artista/${slug}`} className="text-gold hover:underline">
    {children}
  </Link>
);

type Secao = { titulo: string; paragrafos: React.ReactNode[] };

/**
 * Hand-written text per decade, keyed by start year. Facts come from the
 * records' own sourced `sobre_pt`. No prices or counts in here: FacetIntro
 * computes those live, and a number typed into prose goes stale.
 */
const TEXTOS: Partial<Record<number, Secao[]>> = {
  1980: [
    {
      titulo: "Pop e rock dos anos 80 em vinil",
      paragrafos: [
        <>
          Thriller, de <A slug="michael-jackson">Michael Jackson</A>, saiu em novembro de 1982, passou 37 semanas no topo
          da parada americana e segue como o álbum mais vendido da história, com cerca de 70 milhões de cópias. Bad veio
          em 1987, fechou a parceria com Quincy Jones e pôs cinco singles em primeiro lugar nos Estados Unidos.
        </>,
        <>
          Brothers in Arms, do <A slug="dire-straits">Dire Straits</A>, e Songs from the Big Chair, do{" "}
          <A slug="tears-for-fears">Tears for Fears</A>, são ambos de 1985. O primeiro ficou nove semanas na liderança da
          Billboard 200 e foi o primeiro álbum a vender mais de um milhão de unidades em CD. O segundo tem “Shout” e “Everybody Wants to Rule the World”, dois números um na
          mesma parada de singles.
        </>,
      ],
    },
    {
      titulo: "Metal e hard rock",
      paragrafos: [
        <>
          Back in Black, de julho de 1980, foi o primeiro disco do <A slug="ac-dc">AC/DC</A> com Brian Johnson, gravado
          poucos meses depois da morte de Bon Scott. Dois anos mais tarde, The Number of the Beast apresentou Bruce
          Dickinson como vocalista do <A slug="iron-maiden">Iron Maiden</A>. O{" "}
          <A slug="metallica">Metallica</A> gravou Master of Puppets em Copenhague no fim de 1985; lançado em março de
          1986, foi o último com o baixista Cliff Burton.
        </>,
        <>
          Appetite for Destruction, do <A slug="guns-n-roses">Guns N’ Roses</A>, entrou na Billboard 200 em 182º
          lugar, em 1987, e levou um ano para chegar ao topo. Hysteria, do <A slug="def-leppard">Def Leppard</A>, é do
          mesmo ano e rendeu sete singles.
        </>,
      ],
    },
    {
      titulo: "Pós-punk e synth-pop",
      paragrafos: [
        <>
          O <A slug="new-order">New Order</A> estreou com Movement, em 1981, ainda com Martin Hannett, o produtor do Joy
          Division. Para ouvir os singles, o disco é Substance, coletânea de 1987 com as versões de 12 polegadas. No{" "}
          <A slug="depeche-mode">Depeche Mode</A>, o caminho vai de Some Great Reward (1984), feito com sons de martelo e
          ruído industrial, a Music for the Masses (1987). <A slug="the-cure">The Cure</A> encerrou a década com
          Disintegration, em maio de 1989, de onde saíram “Lullaby” e “Lovesong”.
        </>,
      ],
    },
    {
      titulo: "Discos brasileiros dos anos 80",
      paragrafos: [
        <>
          <A slug="lulu-santos">Lulu Santos</A> estreou em 1982 com Tempos Modernos, produzido por Liminha, e no ano
          seguinte lançou O Ritmo do Momento, o disco de “Como Uma Onda”. Também de 1982, Luz levou{" "}
          <A slug="djavan">Djavan</A> a Los Angeles: Stevie Wonder toca gaita e canta em “Samurai”.
        </>,
        <>
          Ideologia, de <A slug="cazuza">Cazuza</A>, saiu em abril de 1988, ganhou o Prêmio Sharp de álbum do ano e tem
          “Brasil” e “Faz Parte do Meu Show”. No metal, o <A slug="sepultura">Sepultura</A> gravou
          Schizophrenia em Belo Horizonte, em 1987, o primeiro com Andreas Kisser na guitarra.
        </>,
      ],
    },
    {
      titulo: "LP original ou reedição?",
      paragrafos: [
        <>
          A década desta página é a do lançamento do álbum. A cópia à venda pode ter sido prensada este ano, e entre os
          anúncios que trazem essa informação a maioria é de reedições. Vale abrir a página do disco antes de escolher:
          Brothers in Arms, por exemplo, teve reedições em meia velocidade em 2006 e 2021 e uma edição de 40 anos em 2025.
          Hysteria é comprido para um LP simples, e as reedições em disco duplo dão mais espaço ao sulco.
        </>,
      ],
    },
  ],
  1990: [
    {
      titulo: "Grunge e rock alternativo dos anos 90 em vinil",
      paragrafos: [
        <>
          Ten, estreia do <A slug="pearl-jam">Pearl Jam</A>, e Nevermind, segundo disco do{" "}
          <A slug="nirvana">Nirvana</A>, são de 1991. Ten demorou a pegar: só chegou ao segundo lugar da Billboard 200 no
          fim de 1992, ano em que o <A slug="alice-in-chains">Alice in Chains</A> lançou Dirt, o último com a formação
          original. O MTV Unplugged in New York foi gravado em novembro de 1993, com as 14 músicas numa única passagem, e
          saiu sete meses depois da morte de Kurt Cobain.
        </>,
        <>
          Em 1994 o <A slug="green-day">Green Day</A> trocou um selo independente pela Reprise e fez Dookie, que passou de
          vinte milhões de cópias. Do mesmo ano é Grace, único disco de estúdio de{" "}
          <A slug="jeff-buckley">Jeff Buckley</A>, com a versão de “Hallelujah” montada a partir de mais de 20
          tomadas.
        </>,
      ],
    },
    {
      titulo: "Rap, R&B e pop",
      paragrafos: [
        <>
          Enter the Wu-Tang (36 Chambers), do <A slug="wu-tang-clan">Wu-Tang Clan</A>, saiu em 9 de novembro de 1993, com
          produção de RZA. Cinco meses depois veio Illmatic, que <A slug="nas">Nas</A> lançou aos 20 anos, com DJ Premier,
          Pete Rock e Q-Tip entre os produtores. The Miseducation of Lauryn Hill, de 1998, foi gravado em parte no estúdio
          de Bob Marley na Jamaica e deu a <A slug="lauryn-hill">Lauryn Hill</A> o Grammy de Álbum do Ano.
        </>,
        <>
          O mesmo prêmio tinha ido em 1996 para Jagged Little Pill, de{" "}
          <A slug="alanis-morissette">Alanis Morissette</A>, doze semanas em primeiro nos Estados Unidos. Quem procura{" "}
          <A slug="sade">Sade</A> costuma cair em The Best of Sade, de 1994. A coletânea traz vários singles nas versões
          editadas de 7 polegadas, então as faixas completas estão nos álbuns.
        </>,
      ],
    },
    {
      titulo: "Discos brasileiros dos anos 90",
      paragrafos: [
        <>
          O <A slug="sepultura">Sepultura</A> abriu a década com Arise (1991), gravou Chaos A.D. no País de Gales em 1993 e
          chegou a Roots em 1996, com Carlinhos Brown na percussão e um canto xavante em “Itsári”. Foi o último
          de estúdio com Max Cavalera.
        </>,
        <>
          Usuário, estreia do <A slug="planet-hemp">Planet Hemp</A>, é de 1995 e vendeu mais de 140 mil cópias, com o clipe
          de “Legalize Já” censurado. <A slug="renato-russo">Renato Russo</A> fez dois discos solo no período:
          The Stonewall Celebration Concert (1994), em inglês, e Equilíbrio Distante (1995), em italiano.
        </>,
      ],
    },
    {
      titulo: "O que muda entre as edições",
      paragrafos: [
        <>
          A década desta página é a do lançamento do álbum, e entre os anúncios que informam a prensagem a maioria é de
          reedições. O álbum preto do <A slug="metallica">Metallica</A>, de 1991, ganhou uma remasterização de Bob Ludwig
          nos 30 anos. Dookie vai da prensagem simples a uma caixa de seis LPs com demos e dois shows. A página de cada
          disco mostra a edição, a cor e o histórico de preço daquela cópia.
        </>,
      ],
    },
  ],
};

/** Below the grid on purpose: the records lead, the reading follows. */
export default function DecadaTexto({ decada, className = "" }: { decada: number; className?: string }) {
  const secoes = TEXTOS[decada];
  if (!secoes) return null;

  return (
    <div className={`bg-sleeve border border-groove rounded-xl p-6 space-y-6 ${className}`}>
      {secoes.map((s) => (
        <section key={s.titulo}>
          <h2 className="font-display text-xl font-bold text-cream mb-3">{s.titulo}</h2>
          {s.paragrafos.map((p, i) => (
            <p key={i} className="text-parchment text-sm leading-relaxed mb-3 last:mb-0">
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
