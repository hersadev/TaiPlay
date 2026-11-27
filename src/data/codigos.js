// Códigos de acceso válidos (ver utils/acceso.js): de cada uno solo se guarda
// su hash y el nombre de quien lo tiene cifrado con el propio código, para
// que el repositorio público no muestre ni códigos ni nombres.
// No se editan a mano, sino con scripts/codigo.js:
//   npm run codigo -- <nombre>                  crea un código nuevo
//   npm run codigo -- TAI-XXXX-XXXX <nombre>    le cambia el nombre
//   npm run codigo -- --quitar <código|nombre>  le quita el acceso
// Tras cualquier cambio hay que desplegar. Al quitar un código, la próxima vez
// que esa persona abra la app se le volverá a pedir.

// Canal de ntfy.sh al que llega un aviso cada vez que un código se activa en
// un dispositivo nuevo. Suscríbete a él en la app ntfy para recibirlos.
export const CANAL_AVISOS = 'taiplay-f3b413787739d6f5';

export const CODIGOS = [
  { hash: '73cd0fa10fb0d78e8f0fe82186d6a54604f551cc0d42243b4ac9e0ae9a438a01', iv: '35f06890', nombre: '46795af850' },
  { hash: 'cf787f3169625edf97c038e8371f0a2c154b9a9967ff5e09394e05f183d4a023', iv: 'dab3d2d5', nombre: 'd4c451dedc35' },
  { hash: '80355825074ebed63e07f1bcfb7269e25b9f4e204b5835011f7c9a3e2a437958', iv: 'f5fe6727', nombre: 'c12082c69f' },
  { hash: '1f6dfeeebb94caf701bbed36dbb51532b5075643a31f6505d8162702edd1db23', iv: '79dba026', nombre: '200c2ece7d8bd4f1f64a' },
  { hash: '35c3e23c243b6309f60e9bead23da73cda5187fae7412bc98dfc7b3861bf99c0', iv: '3654d079', nombre: '4f6252596b4a8dbc42e9' },
  { hash: 'a9fbddae5f94a26002f165e5a6de256a2dadc21e3df8956fcb8a98daa19697d5', iv: 'c812de59', nombre: '1c9e4561e5454919d507' },
  { hash: 'e4035705d13e69455282dd08350e7e6210c0d856a8db6274eb833b082a6f10ba', iv: '8e487dec', nombre: 'f295f10e1b5e5ddc6803' },
  { hash: 'e8b95d981c7ce1ac2b5d6b435079020d5290afb5c080a525eb273ebaafaf352c', iv: '4dfa598f', nombre: '3652eaa78d668361422e' },
  { hash: '8634d904407d2ee38b40378d575eaf4d74d1dd71854e08bce0745e49d7b5211d', iv: '77b134f8', nombre: '915931d71a463d0fcbae' },
  { hash: '84551d29cebc1c770f2d53181d76f8c9302eaa8dc9e686d523abc4c12e9a4857', iv: '67c18145', nombre: 'b7fa4fdeca3569ba3b59' },
  { hash: '1e739bbc11632632cf40588530f59de86f46f636609cf943994d9539222c8b45', iv: 'e596382a', nombre: 'b9a3ff76a104f536892a' },
];
