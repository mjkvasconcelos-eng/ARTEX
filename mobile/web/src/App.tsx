import { useState } from 'react';
import { Activity, ShieldCheck, Radar, FileText, Settings, LogOut, Wifi, LockKeyhole } from 'lucide-react';
import { artexApi } from './api';

export default function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [logged, setLogged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Conecte-se à sua instalação ARTEX.');
  const [server] = useState(import.meta.env.VITE_ARTEX_API_BASE || 'URL do servidor não configurada');

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await artexApi.login(username, password);
      setLogged(true);
      setMessage('Sessão autenticada.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Falha no login.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await artexApi.logout();
    setLogged(false);
    setPassword('');
    setMessage('Sessão encerrada.');
  }

  return <main className="shell">
    <header className="top">
      <div className="brand"><span className="brandmark">A</span><div><b>ARTEX</b><small>MOBILE SECURITY CONSOLE</small></div></div>
      <span className="pill"><span className="dot"/> {logged ? 'AUTENTICADO' : 'OFFLINE'}</span>
    </header>
    {!logged ? <section className="login panel">
      <div className="heroicon"><ShieldCheck size={30}/></div>
      <h1>Acesse seu ARTEX</h1>
      <p>Entre na sua instalação privada. O ARTEX continua executando no seu servidor.</p>
      <form onSubmit={login}>
        <label>Usuário<input autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} required /></label>
        <label>Senha<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
        <button disabled={busy}>{busy ? 'Conectando…' : 'Conectar com segurança'}</button>
      </form>
      <p className="hint"><LockKeyhole size={14}/> Token mantido apenas em memória nesta versão inicial.</p>
      <div className="status">{message}</div>
    </section> : <>
      <section className="welcome">
        <div><span className="eyebrow">CENTRAL DE OPERAÇÕES</span><h1>Painel de segurança</h1><p>Visão geral da sua instalação ARTEX.</p></div>
        <button className="secondary" onClick={logout}><LogOut size={16}/> Sair</button>
      </section>
      <section className="cards">
        <article className="panel"><Activity/><b>Atividade</b><small>Conectado ao servidor</small></article>
        <article className="panel"><Radar/><b>Análises</b><small>Integração em preparação</small></article>
        <article className="panel"><FileText/><b>Relatórios</b><small>Resultados em breve</small></article>
      </section>
      <section className="panel server">
        <div><Wifi/><div><b>Servidor ARTEX</b><small>{server}</small></div></div>
        <span className="connected">Sessão ativa</span>
      </section>
      <section className="notice"><ShieldCheck/><div><b>Operações protegidas</b><p>Os comandos de análise serão habilitados após validar os endpoints, escopo e aprovações do servidor.</p></div></section>
    </>}
    <footer><Settings size={14}/> ARTEX Mobile · MVP 0.1.0 · interface independente</footer>
  </main>;
}