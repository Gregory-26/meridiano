import type { Metadata } from "next";
import Demo from "@/components/meridiano/demo";

export const metadata: Metadata = {
  title: "Meridiano | Rastreamento internacional",
  description: "Consulte códigos de várias transportadoras e abra o histórico de cada encomenda em uma lista única.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <main id="conteudo" className="product theme-meridiano">
      <header><a href="#conteudo">Meridiano</a><nav aria-label="Seções"><a href="#demo">Rastreamento internacional</a><a href="#ajuda">Ajuda</a></nav></header>
      <div className="product-layout">
        <section className="product-intro"><h1>Remessas sem fronteiras.</h1><p>Consulte códigos de várias transportadoras e abra o histórico de cada encomenda em uma lista única.</p></section>
        <section className="product-demo" id="demo" aria-label="Rastreamento internacional">
          <Demo />
        </section>
      </div>
      <footer id="ajuda"><details><summary>Como consulto vários códigos?</summary><p>Separe os códigos por vírgulas ou espaços e consulte até 12 por vez.</p></details><p>Projeto fictício · Demonstração com dados simulados</p></footer>
    </main>
  );
}
