import { buscarVAU } from "../services/calculatorService.js";




export const calculadoraINSS = async (req, res) => {

  console.log('Iniciando a Calculadora de INSS')

  //DEFINIÇÃO DOS PARAMETROS DA CALCULADORA
  const {
    uf,
    areaObra,
    tipoObra,
    finalidadeObra,
    materialObra,
    dataInicio,
    dataFinal
  } = req.body;

  console.log("🔧 Dados recebidos:", req.body);

  //BUSCAR A LINHA DO VAU, PARA O ULTIMO MES, DO RESPECTIV ESTADO
  let vau = await buscarVAU(uf)
  console.log (vau)

  //DEFINIÇÃO DO TIPO DO ESTADO CONFORME TIPO DA OBRA
  vau = determinacaoVAU(tipoObra, vau[0])
  console.log (`O VAU é de ${vau} para o estado de ${uf}`)

  //CALCULO DO PERCENTUAL DE EQUIVALENCIA
  let percentualEquivalencia = calculoPercentualEquivalencia(finalidadeObra, areaObra)

  //CUSTO DA OBRA POR DESTINAÇÃO
  console.log(vau)
  let custoObraDestinacao = areaObra * vau * percentualEquivalencia

  console.log(`O Custo da Obra por destinação é ${custoObraDestinacao}.`)

  //CALCULO DO FATOR SOCIAL
  let fatorSocial = calcularFatorSocial(areaObra)
  console.log(`O fator social para essa obra e de ${fatorSocial}.`)

  //CALCULO DO PERCENTUAL DE MÃO DE OBRA
  let percentualMO = calculoPercentualMO(materialObra)
  console.log(`O percentual de MO para esta obra é de ${percentualMO}`)

  //CALCULO DA RMT (REMUNERACAO DE MAO DE OBRA)
  let RMTTotal = custoObraDestinacao * fatorSocial * percentualMO
  console.log(`A RMT total e de ${RMTTotal}`)

  //CALCULO DA REDUCAO POR USO DE CONCREOT
  let descontoUsoConcreto = 0.0674 * 0.05
  let remuneracaoUsoConcreto = custoObraDestinacao * descontoUsoConcreto
  console.log(`O desconto para uso de concreto e de ${remuneracaoUsoConcreto}.`)

  //CALCULO DA RMT BASE PARA TRIBUTAÇÃO
  let RMTTributavel = RMTTotal - remuneracaoUsoConcreto
  console.log(`A RMT base para tributacao e de ${RMTTributavel}`)

  //CONTRIBUICOES
  let cpPatronal = .2 * RMTTributavel
  let cpSegurados = .08 * RMTTributavel
  let cpGILRAT = .03 * RMTTributavel
  let cpSalarioEducacao = .025 * RMTTributavel
  let cpINCRA = .002 * RMTTributavel
  let cpSEBRAE = .006 * RMTTributavel
  let cpSESI = .015 * RMTTributavel
  let cpSENAI = .01 * RMTTributavel

  //CONTIBUIÇÃO DE INSS PADRÃO
  let INSSObraAfericaoIndireta = cpPatronal + cpSegurados + cpGILRAT + cpSalarioEducacao + cpINCRA + cpSEBRAE + cpSESI + cpSENAI
  console.log(`O INSS a pagar da sua obra e de ${INSSObraAfericaoIndireta}`)

  //CHAMAR A FUNÇÃO DE REDUÇÃO DO INSS PADRÃO
  let valorReduzido = CalculadoraReducaoINSS(RMTTributavel, areaObra, dataInicio, dataFinal)

  console.log(`A Redução do INSS será de R$ ${valorReduzido}`)

  //CALCULO DO PERCENTUAL DE REDUCAO
  let percentualReducao = 1 - (valorReduzido / INSSObraAfericaoIndireta)
  console.log(`O percentual de reducao é de ${percentualReducao * 100}%.`)

  //RETORNAR DADOS PARA O FRONT END
  let envelope = {
    INSSObraAfericaoIndireta,
    valorReduzido,
    percentualReducao
  }

  res.status(200).json(envelope)

  //FUNCOES DIVERSAS

  function calculoPercentualEquivalencia(tipoObra, areaObra) {

    //SE FOR RESIDENCIAL UNIFAMILAIR
    if (tipoObra == 'residencial_unifamiliar' || tipoObra == 'casa_popular') {
      if (areaObra <= 1000) {
        return 0.89
      } else return 0.85

      //SE FOR RESIDENCIAL MULTIFAMILIAR
    } else if (tipoObra == 'residencial_multifamiliar' || tipoObra == 'conjunto_habitacional_popular') {
      if (areaObra <= 1000) {
        return 0.90
      } else return 0.86

      //SE FOR COMERCIAL, SALAS E LOJAS  
    } else if (tipoObra == 'salas_lojas') {
      if (areaObra <= 3000) {
        return 0.86
      } else return 0.83

      //SE FOR GALPAO COMERCIAL
    } else if (tipoObra == 'galpaoIndustrial') {
      return .95
    }
  }

  function determinacaoVAU(tipoObra, vau) {
    console.log(vau)
    if (tipoObra == 'casa_popular') {
      return vau.casa_popular
    }

    if (tipoObra == 'comercial_salas_e_lojas') {
      return vau.comercial_salas_e_lojas
    }

    if (tipoObra == 'conjunto_habitacional_popular') {
      return vau.conjunto_habitacional_popular
    }

    if (tipoObra == 'edificio_de_garagens') {
      return vau.edificio_de_garagens
    }

    if (tipoObra == 'galpao_industrial') {
      return vau.galpao_industrial
    }

    if (tipoObra == 'residencial_multifamiliar') {
      return vau.residencial_multifamiliar
    }

    if (tipoObra == 'residencial_unifamiliar') {
      return vau.residencial_unifamiliar
    }
  }

  function calcularFatorSocial(areaObra) {

    if (areaObra <= 70) {
      return .2
    }

    if (areaObra <= 200) {
      return .4
    }

    if (areaObra <= 300) {
      return .55
    }

    if (areaObra <= 400) {
      return .70
    }

    else return .9

  }

  function calculoPercentualMO(materialObra) {
    if (materialObra == 'alvenaria') {
      return .20
    }

    if (materialObra == 'madeira') {
      return .15
    }

    if (materialObra == 'mista') {
      return .15
    }
  }
}

export function CalculadoraReducaoINSS(RMTTributavel, areaObra, dataInicio, dataFinal) {

  //DETERMINAÇÃO DO FATOR DE AJUSTE
  let fatorAjuste = calculoFatorAjuste(areaObra)

  //DETERMINAÇÃO DA DURAÇÃO DA OBRA
  let mesesEntreDatas = calculadoraMesesEntreDatas(dataInicio, dataFinal)
  console.log(`A duracao da obra foi de ${mesesEntreDatas} meses.`)

  //DETERMINAÇÃO DA CONTRIBUIÇÃO COM O FATOR DE AJUSTE
  let RMTComFatorAjuste = RMTTributavel * fatorAjuste
  console.log(`O limite minimo para contribuicao e de R$ ${RMTComFatorAjuste}`)

  //DETERMINAÇÃO DA REMUNERAÇÃO MENSAL 
  let remuneracaoMensal = RMTComFatorAjuste / (mesesEntreDatas)
  console.log(`A contribuicao mensal é de ${remuneracaoMensal}`)

  //CALCULO DA CORREÇÃO MÉDIA
  let contribuicaoPatronal = RMTComFatorAjuste * .20
  console.log(`A contribuição patronal será de R$ ${contribuicaoPatronal}`)

  //CALCULO DA MULTA
  let multa = contribuicaoPatronal * .20
  console.log(`A multa será de R$ ${multa}`)

  //CALCULO MAED
  let maedTotal = 100 * mesesEntreDatas
  console.log(`O Total de MAED sera de R$ ${maedTotal}`)

  //TOTAL REDUZIDO
  let INSSAposReducao = contribuicaoPatronal + multa + maedTotal
  console.log(`O total a ser pago, após a redução sera de R$ ${INSSAposReducao}.`)


  return INSSAposReducao

  //FUNÇÕES

  //FATOR DE AJUSTE
  function calculoFatorAjuste(areaObra) {
    if (areaObra < 350) {
      return .5
    } else {
      return .70
    }
  }


  //CALCULA MESES ENTRE AS DATAS
  function calculadoraMesesEntreDatas(dataInicial, dataFinal) {
    const inicio = new Date(dataInicial);
    const fim = new Date(dataFinal);

    let meses = (fim.getFullYear() - inicio.getFullYear()) * 12;
    meses += fim.getMonth() - inicio.getMonth();

    // Se o dia final for menor que o inicial, desconta um mês
    if (fim.getDate() < inicio.getDate()) {
      meses--;
    }

    return meses < 0 ? 0 : meses;
  }


}

