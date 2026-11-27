/*
  Rotas de /jogadores usando o model Jogador que você JÁ TEM no schema.prisma.
  Não precisa alterar o schema nem rodar migrate.

  1) Salve como backend/src/routes/jogadores.js (se já existir uma rota de
     jogadores, compare com esta e aproveite só o que faltar).
  2) No app.js/server.js:   app.use('/jogadores', require('./routes/jogadores'))
  3) O PrismaClient já está criado logo abaixo (não depende de outro arquivo).
*/
const express = require('express')
const router = express.Router()
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// Campos que a tela envia. O que não vier (undefined) o Prisma ignora,
// então telefone, altura e data_nascimento não são apagados ao editar.
function dados(body) {
  const { nome, email, posicao, numero_camisa, time, status } = body
  return {
    nome,
    email: email === undefined ? undefined : email || null,
    posicao: posicao === undefined ? undefined : posicao || null,
    numero_camisa:
      numero_camisa === undefined
        ? undefined
        : numero_camisa === '' || numero_camisa === null
        ? null
        : Number(numero_camisa),
    time: time === undefined ? undefined : time || null,
    status,
  }
}

router.get('/', async (req, res) => {
  try {
    const jogadores = await prisma.jogador.findMany({ orderBy: { nome: 'asc' } })
    res.json(jogadores)
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Erro ao listar jogadores' })
  }
})

router.post('/', async (req, res) => {
  if (!req.body.nome) return res.status(400).json({ erro: 'Nome é obrigatório' })
  try {
    const jogador = await prisma.jogador.create({ data: dados(req.body) })
    res.status(201).json(jogador)
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ erro: 'E-mail já cadastrado' })
    console.error(e)
    res.status(500).json({ erro: 'Erro ao criar jogador' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const jogador = await prisma.jogador.update({
      where: { id: Number(req.params.id) },
      data: dados(req.body),
    })
    res.json(jogador)
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ erro: 'Jogador não encontrado' })
    if (e.code === 'P2002') return res.status(409).json({ erro: 'E-mail já cadastrado' })
    console.error(e)
    res.status(500).json({ erro: 'Erro ao atualizar jogador' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    await prisma.jogador.delete({ where: { id: Number(req.params.id) } })
    res.status(204).end()
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ erro: 'Jogador não encontrado' })
    console.error(e)
    res.status(500).json({ erro: 'Erro ao excluir jogador' })
  }
})

module.exports = router