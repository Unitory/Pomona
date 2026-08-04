import { useState } from 'react';
import { ChevronLeft, ChevronDown, Mail } from 'lucide-react';
import '../styles/Help.css';

const CONTACT_EMAIL = 'victoriasantiagocontato@gmail.com';

const FAQ_SECTIONS = [
  {
    titulo: 'Dashboard',
    perguntas: [
      {
        pergunta: 'O que aparece na tela inicial?',
        resposta:
          'A tela inicial mostra sugestões de receitas pra hoje, suas receitas mais acessadas e um atalho por categorias. Toque numa categoria para filtrar as receitas exibidas, ou em "Todas" para ver tudo de novo.',
      },
      {
        pergunta: 'Como funciona o carrossel de sugestões?',
        resposta:
          'Arraste para o lado (ou toque nos pontinhos) para ver as próximas sugestões. Em datas comemorativas (Natal, Páscoa, Festa Junina), receitas marcadas com essas ocasiões aparecem primeiro.',
      },
    ],
  },
  {
    titulo: 'Adicionar receita',
    perguntas: [
      {
        pergunta: 'Quais são as formas de cadastrar uma receita?',
        resposta:
          'Você pode digitar a receita manualmente, preenchendo ingredientes e modo de preparo, ou usar "Receita por Foto" para fotografar uma receita já escrita e deixar o app transcrever automaticamente.',
      },
      {
        pergunta: 'Como funciona a receita por foto?',
        resposta:
          'Tire até 5 fotos da receita (pode dividir entre ingredientes, modo de preparo etc.) e a inteligência artificial preenche um formulário com o que conseguiu ler. Revise e edite qualquer campo antes de salvar — nada é salvo automaticamente sem sua confirmação.',
      },
      {
        pergunta: 'Por que o autocomplete de ingredientes não sugere o que eu digitei?',
        resposta:
          'O autocomplete usa uma lista pronta com os ingredientes mais comuns. Se o seu ingrediente não estiver na lista, é só continuar digitando normalmente — ele será salvo do mesmo jeito, só não vai aparecer como sugestão.',
      },
    ],
  },
  {
    titulo: 'Conversor de medidas',
    perguntas: [
      {
        pergunta: 'De onde vêm os valores de conversão?',
        resposta:
          'O conversor já vem com uma tabela pronta de gramas por xícara para os ingredientes mais usados na cozinha brasileira. Você pode editar qualquer valor para criar sua própria versão personalizada, sem alterar o padrão para os outros usuários.',
      },
      {
        pergunta: 'Posso adicionar um ingrediente que não está na lista?',
        resposta:
          'Sim. Toque em "Adicionar Ingrediente", informe o nome e quantos gramas equivalem a 1 xícara. Ele passa a aparecer na sua tabela pessoal de equivalências.',
      },
    ],
  },
  {
    titulo: 'Favoritos e perfil',
    perguntas: [
      {
        pergunta: 'Como favorito uma receita?',
        resposta:
          'Na tela de detalhes da receita, toque no ícone de coração. Suas receitas favoritas ficam reunidas em "Minhas Receitas Favoritas", no seu perfil.',
      },
      {
        pergunta: 'Como troco minha foto de perfil ou nome?',
        resposta:
          'Vá em Perfil, toque na sua foto para trocar a imagem, ou no seu nome para editá-lo diretamente.',
      },
      {
        pergunta: 'Como recupero minha senha?',
        resposta:
          'Na tela de login, toque em "Esqueci minha senha" e informe seu e-mail cadastrado. Você vai receber um link para criar uma nova senha.',
      },
    ],
  },
];

function Help({ onNavigate }) {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (key) => {
    setOpenIndex(openIndex === key ? null : key);
  };

  return (
    <div className="help-screen">
      <div className="help-header">
        <button className="back-button" onClick={() => onNavigate('profile')}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="help-title">Ajuda</h1>
        <div style={{ width: 24 }} />
      </div>

      <div className="help-content">
        <section className="help-about">
          <h2 className="help-about-title">Sobre o Pomona</h2>
          <p className="help-about-text">
            Pomona é o seu caderno de receitas digital: guarde suas receitas favoritas, adicione
            novas digitando ou fotografando, converta medidas com facilidade e tenha tudo à mão
            na hora de cozinhar — de onde estiver.
          </p>
        </section>

        {FAQ_SECTIONS.map((secao) => (
          <section key={secao.titulo} className="help-section">
            <h3 className="help-section-title">{secao.titulo}</h3>
            <div className="help-faq-list">
              {secao.perguntas.map((item, i) => {
                const key = `${secao.titulo}-${i}`;
                const isOpen = openIndex === key;
                return (
                  <div key={key} className={`help-faq-item ${isOpen ? 'open' : ''}`}>
                    <button className="help-faq-question" onClick={() => toggle(key)}>
                      <span>{item.pergunta}</span>
                      <ChevronDown size={18} className="help-faq-chevron" />
                    </button>
                    {isOpen && <p className="help-faq-answer">{item.resposta}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <section className="help-contact">
          <h3 className="help-section-title">Ainda precisa de ajuda?</h3>
          <p className="help-contact-text">
            Não encontrou o que precisava? Fale com a gente e teremos prazer em ajudar.
          </p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="help-contact-button">
            <Mail size={18} />
            {CONTACT_EMAIL}
          </a>
        </section>
      </div>
    </div>
  );
}

export default Help;
