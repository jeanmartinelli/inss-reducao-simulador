import express from "express";
import { calculadoraINSS } from "../controllers/vauController.js";

const router = express.Router();

//ROTA QUE CHAMA A CALCULADORA DE INSS
router.get ('/calculadora', calculadoraINSS);


//ROTA QUE CHAMA A CALCULADORA DE INSS
router.post ('/calculadora', calculadoraINSS);

export default router;
