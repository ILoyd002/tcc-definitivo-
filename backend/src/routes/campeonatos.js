// backend/src/routes/campeonatos.js
const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

const router = express.Router();

/*
 * Descobre o id do usuário a partir do token JWT enviado no cabeçalho
 *   Authorization: Bearer <token>
 *
 * Retorna null se não houver token ou se ele for inválido.
 * O motivo da falha aparece no terminal do backend.
 */
function obterUsuarioId(req) {
  const cabecalho = req.headers.authorization || '';
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7).trim() : null;

  if (!token) {
    console.error('[campeonatos] Requisição sem token Bearer');
    return null;
  }

  if (!process.env.JWT_SECRET) {
    console.error('[campeonatos] JWT_SECRET está undefined (o .env foi carregado?)');
    return null;
  }

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    const id = dados.id ?? dados.userId ?? dados.usuario_id ?? dados.sub ?? null;

    if (id === null || id === undefined || id === '') {
      console.error('[campeonatos] Token válido, mas sem id no payload:', dados);
      return null;
    }

    // Funciona tanto com id Int (autoincrement) quanto String (uuid/cuid)
    const numero = Number(id);
    return Number.isNaN(numero) ? String(id) : numero;
  } catch (erro) {
    // Ex.: "jwt expired", "invalid signature", "jwt malformed"
    console.error('[campeonatos] JWT inválido:', erro.message);
    return null;
  }
}

// GET /campeonatos
// Públicos: aparecem para todos.
// Privados: aparecem só para quem criou.
router.get('/', async (req, res) => {
  const usuarioId = obterUsuarioId(req);

  try {
    const filtro = usuarioId !== null
      ? { OR: [{ publico: true }, { criador_id: usuarioId }] }
      : { publico: true };

    const campeonatos = await prisma.campeonato.findMany({
      where: filtro,
      orderBy: { data_inicio: 'desc' }
    });

    res.json(
      campeonatos.map((c) => ({
        ...c,
        eh_meu: usuarioId !== null && c.criador_id === usuarioId
      }))
    );
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar campeonatos' });
  }
});

// POST /campeonatos - cria um novo campeonato (precisa estar logado)
router.post('/', async (req, res) => {
  const usuarioId = obterUsuarioId(req);

  if (usuarioId === null) {
    return res.status(401).json({ erro: 'Usuário não identificado. Faça login novamente.' });
  }

  const {
    nome, data_inicio, data_fim, formato, max_equipes,
    status, regulamento, publico
  } = req.body;

  if (!nome || !data_inicio || !data_fim || !formato || !max_equipes) {
    return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios' });
  }

  const maxEquipes = Number(max_equipes);

  if (!Number.isInteger(maxEquipes) || maxEquipes < 1) {
    return res.status(400).json({ erro: 'Número máximo de equipes inválido' });
  }

  try {
    const campeonato = await prisma.campeonato.create({
      data: {
        nome: String(nome).trim(),
        data_inicio: String(data_inicio).slice(0, 10),
        data_fim: String(data_fim).slice(0, 10),
        formato,
        max_equipes: maxEquipes,
        status: status || 'planejado',
        regulamento: regulamento || null,
        publico: publico !== false, // se não vier nada, fica público
        criador_id: usuarioId       // vem do token, não do corpo da requisição
      }
    });

    res.status(201).json(campeonato);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao criar campeonato' });
  }
});

// DELETE /campeonatos/:id - só quem criou pode excluir
router.delete('/:id', async (req, res) => {
  const usuarioId = obterUsuarioId(req);

  if (usuarioId === null) {
    return res.status(401).json({ erro: 'Usuário não identificado. Faça login novamente.' });
  }

  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ erro: 'Campeonato inválido' });
  }

  try {
    const { count } = await prisma.campeonato.deleteMany({
      where: { id, criador_id: usuarioId }
    });

    if (count === 0) {
      return res.status(403).json({ erro: 'Você não pode excluir este campeonato' });
    }

    res.status(204).send();
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao excluir campeonato' });
  }
});

// GET /campeonatos/:id - busca um campeonato (usado para preencher a tela de edição)
// Privados só podem ser vistos por quem criou.
router.get('/:id', async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ erro: 'Campeonato inválido' });
  }

  try {
    const c = await prisma.campeonato.findUnique({ where: { id } });

    if (!c || (!c.publico && c.criador_id !== usuarioId)) {
      return res.status(404).json({ erro: 'Campeonato não encontrado' });
    }

    res.json({ ...c, eh_meu: usuarioId !== null && c.criador_id === usuarioId });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar campeonato' });
  }
});

// PUT /campeonatos/:id - edita um campeonato (só quem criou pode editar)
router.put('/:id', async (req, res) => {
  const usuarioId = obterUsuarioId(req);

  if (usuarioId === null) {
    return res.status(401).json({ erro: 'Usuário não identificado. Faça login novamente.' });
  }

  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ erro: 'Campeonato inválido' });
  }

  const {
    nome, data_inicio, data_fim, formato, max_equipes,
    status, regulamento, publico
  } = req.body;

  if (!nome || !data_inicio || !data_fim || !formato || !max_equipes) {
    return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios' });
  }

  const maxEquipes = Number(max_equipes);

  if (!Number.isInteger(maxEquipes) || maxEquipes < 1) {
    return res.status(400).json({ erro: 'Número máximo de equipes inválido' });
  }

  try {
    // criador_id no where garante que só o dono consegue editar
    const { count } = await prisma.campeonato.updateMany({
      where: { id, criador_id: usuarioId },
      data: {
        nome: String(nome).trim(),
        data_inicio: String(data_inicio).slice(0, 10),
        data_fim: String(data_fim).slice(0, 10),
        formato,
        max_equipes: maxEquipes,
        status: status || 'planejado',
        regulamento: regulamento || null,
        publico: publico !== false
      }
    });

    if (count === 0) {
      return res.status(403).json({ erro: 'Você não pode editar este campeonato' });
    }

    const atualizado = await prisma.campeonato.findUnique({ where: { id } });
    res.json(atualizado);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao editar campeonato' });
  }
});

module.exports = router;