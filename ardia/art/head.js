/* 会話・能力画面の顔。faces/名前.webp を使う（届くまでは以前の絵。確認用の一覧では proto-art/ink.js の下絵）
 * 戦闘と地図の頭は side.js が別に描く（会話の顔は正面を向くので、体には載せない） */
const FACES={};// 名前 -> 200x200の枠に合わせた顔（画像でも描画でもよい）
const cv2=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const faceKind=id=>FACES[id]&&FACES[id].img?'画像':'描画';
const face200=id=>{if(!FACES[id])FACES[id]=INK.draw(cv2(576,576),id);return FACES[id]};
const setFace=async(id,url)=>{const i=new Image;i.src=url;await i.decode();i.img=1;FACES[id]=i};
const person=id=>({id,hair:CAST[id].hair,skin:CAST[id].sk[0],skinS:CAST[id].sk[1]});
