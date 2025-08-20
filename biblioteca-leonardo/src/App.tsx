import { useEffect, useState } from "react";
import "./App.css";

type Livro = {
  id: number;
  titulo: string;
  autor: string;
  genero: string;
  ano: number;
  lido: boolean;
};

function App() {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [genero, setGenero] = useState("");
  const [ano, setAno] = useState("");
  const [termo, setTermo] = useState("");

  // Carregar livros da API
  useEffect(() => {
    fetch("http://localhost:3001/livros")
      .then((res) => res.json())
      .then((data) => setLivros(data));
  }, []);

  // Adicionar livro
  const addBook = async () => {
    if (!titulo || !autor || !genero || !ano) return;

    const novoLivro: Omit<Livro, "id"> = {
      titulo,
      autor,
      genero,
      ano: Number(ano),
      lido: false,
    };

    const res = await fetch("http://localhost:3001/livros", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoLivro),
    });

    const livroSalvo = await res.json();
    setLivros([...livros, livroSalvo]);

    setTitulo("");
    setAutor("");
    setGenero("");
    setAno("");
  };

  // Marcar como lido
  const toggleLido = async (livro: Livro) => {
    const atualizado = { ...livro, lido: !livro.lido };

    await fetch(`http://localhost:3001/livros/${livro.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(atualizado),
    });

    setLivros(livros.map((l) => (l.id === livro.id ? atualizado : l)));
  };

  // Excluir livro
  const excluirLivro = async (id: number) => {
    await fetch(`http://localhost:3001/livros/${id}`, { method: "DELETE" });
    setLivros(livros.filter((l) => l.id !== id));
  };

  // Buscar livros
  const livrosFiltrados = livros.filter(
    (l) =>
      l.titulo.toLowerCase().includes(termo.toLowerCase()) ||
      l.autor.toLowerCase().includes(termo.toLowerCase()) ||
      l.genero.toLowerCase().includes(termo.toLowerCase())
  );

  return (
    <div className="container">
      <h1>Catálogo de Livros</h1>

      <div id="search-form">
        <input
          type="text"
          placeholder="Pesquisar"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
        />
      </div>

      <div id="addbook-form">
        <h2>Adicionar novo livro</h2>
        <input
          type="text"
          placeholder="Título"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />
        <input
          type="text"
          placeholder="Autor"
          value={autor}
          onChange={(e) => setAutor(e.target.value)}
        />
        <input
          type="text"
          placeholder="Gênero"
          value={genero}
          onChange={(e) => setGenero(e.target.value)}
        />
        <input
          type="number"
          placeholder="Ano"
          value={ano}
          onChange={(e) => setAno(e.target.value)}
        />
        <button onClick={addBook}>Cadastrar</button>
      </div>

      <div id="catalogo">
        {livrosFiltrados.map((livro) => (
          <div key={livro.id} className="book">
            <h3 style={{ color: livro.lido ? "green" : "black" }}>
              {livro.titulo} {livro.lido ? "(Lido)" : ""}
            </h3>
            <p>Autor: {livro.autor}</p>
            <p>Gênero: {livro.genero}</p>
            <p>Ano: {livro.ano}</p>
            <button onClick={() => toggleLido(livro)}>
              {livro.lido ? "Desmarcar" : "Marcar como Lido"}
            </button>
            <button onClick={() => excluirLivro(livro.id)}>Excluir</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
