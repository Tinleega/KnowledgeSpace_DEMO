// All names, discussions, courses and filenames in this demo are fictional.
// Build a fresh graph on reset, with timestamps relative to the first visit.
window.createDemoData = function createDemoData() {
  const users = [
    { id: 'u1', name: 'นที ธารากุล', bio: 'เรียนวิศวกรรมคอมพิวเตอร์ปี 2 ชอบเขียน Java และจดวิธีแก้โจทย์แคลคูลัสไว้ทบทวนกับเพื่อน' },
    { id: 'u2', name: 'พิมพ์ชนก วัฒนกุล', bio: 'ชอบแปลงสูตรคณิตศาสตร์เป็นภาพและสรุปเทคนิคทำโจทย์สั้น ๆ ก่อนสอบ' },
    { id: 'u3', name: 'ธันวา สุขเกษม', bio: 'สนใจการออกแบบซอฟต์แวร์และการทดสอบโค้ด กำลังฝึกอธิบายเรื่องยากผ่านตัวอย่างเล็ก ๆ' },
    { id: 'u4', name: 'มินตรา ศิริชัย', bio: 'ชอบฟิสิกส์และการวาดแผนภาพ โดยเฉพาะเรื่องคลื่น ไฟฟ้า และสนามแม่เหล็ก' },
    { id: 'u5', name: 'ภูริ กิตติพงศ์', bio: 'นักศึกษาวิศวกรรมไฟฟ้า สนใจการวิเคราะห์วงจรและพีชคณิตเชิงเส้น' }
  ];
  const workspaces = [
    { id: 'calculus', name: 'Calculus II', description: 'เทคนิคการอินทิเกรตและการประยุกต์', members: 42 },
    { id: 'programming', name: 'Advanced Computer Programming', description: 'การเขียนโปรแกรมเชิงวัตถุด้วย Java', members: 38 },
    { id: 'physics', name: 'General Physics II', description: 'ไฟฟ้า แม่เหล็ก และคลื่นแม่เหล็กไฟฟ้า', members: 56 },
    { id: 'circuits', name: 'Linear Circuits', description: 'การวิเคราะห์วงจรไฟฟ้าเชิงเส้น', members: 34 },
    { id: 'math', name: 'Mathematics', description: 'เมทริกซ์ เวกเตอร์ และพีชคณิตเชิงเส้น', members: 48 }
  ].map(space => ({ ...space, cover: space.id }));
  const items = [];
  const collections = [];
  const now = Date.now();
  const hour = 60;
  const day = 24 * hour;
  const ago = minutes => now - minutes * 60000;

  // Each group of three entries shares a row in the seed data. Subsequent
  // object moves are independent of this initial arrangement.
  function board(ws, entries) {
    const subject = workspaces.find(space => space.id === ws).name;
    const nextY = [54, 84, 54];
    entries.forEach((entry, index) => {
      const column = index % 3;
      const position = { ws, x: 55 + 332 * column, y: nextY[column] };
      if (entry.items) {
        collections.push({ layout: 'stack', ...entry, ...position });
        nextY[column] += 294;
        return;
      }
      const { age, files = [], replies = [], ...item } = entry;
      items.push({
        subject, tags: [], reactions: {}, ...item, ...position, created: ago(age),
        attachments: files.map(file => typeof file === 'string' ? { name: file } : file),
        comments: replies.map(([author, minutes, body]) => ({ author, created: ago(minutes), body }))
      });
      const height = { note: 205, resource: 215, image: 255, post: entry.image ? 340 : 295 };
      nextY[column] += height[entry.type] + 48;
    });
  }

  board('calculus', [
    {
      id: 'calc-parts', type: 'post', title: 'Integration by Parts',
      body: 'ถ้าเจอผลคูณอย่าง x cos x ลองเลือก u = x และ dv = cos x dx แล้วแทนในสูตร ∫u dv = uv − ∫v du\n\nจะได้ ∫x cos x dx = x sin x − ∫sin x dx = x sin x + cos x + C\n\nลองหาอนุพันธ์ของคำตอบดู พจน์ sin x จะหักล้างกันพอดี',
      author: 'u2', age: 6 * hour, topic: 'การอินทิเกรตทีละส่วน', tags: ['Integration', 'By Parts', 'เทคนิค'],
      files: ['Integration-by-Parts.pdf'], reactions: { u1: 'helpful', u3: 'like', u4: 'thanks', u5: 'helpful' },
      replies: [
        ['u1', 4 * hour, 'ถ้าเปลี่ยน x เป็น x² ต้องทำซ้ำอีกครั้งใช่ไหมครับ'],
        ['u2', 3 * hour, 'ใช่ค่ะ ทำรอบแรกแล้วจะเหลืออินทิกรัลของ 2x sin x ให้ทำทีละส่วนอีกรอบ']
      ]
    },
    {
      id: 'calc-liate', type: 'note', title: 'จำง่าย ๆ ด้วย LIATE', color: 'yellow',
      body: 'ลองเลือก u ตามลำดับนี้ก่อน\nLog → Inverse trig → Algebraic → Trig → Exponential\nแล้วเช็กว่า dv อินทิเกรตได้ง่ายไหม',
      author: 'u1', age: 2 * hour, topic: 'Integration by Parts', tags: ['LIATE', 'สูตรจำ']
    },
    {
      id: 'calc-techniques', name: 'เทคนิคการอินทิเกรต', author: 'u2', color: '#377BE8',
      description: 'เลือกวิธีให้เข้ากับรูปของโจทย์ เริ่มจากการแทนค่าตัวแปรไปจนถึงเศษส่วนย่อย',
      items: ['calc-substitution', 'calc-parts', 'calc-liate', 'calc-parts-pdf', 'calc-trig', 'calc-partial']
    },
    {
      id: 'calc-parts-pdf', type: 'resource', title: 'สรุป Integration by Parts',
      body: 'รวมสูตร การเลือก u กับ dv และตัวอย่างที่ต้องอินทิเกรตทีละส่วนสองรอบ',
      author: 'u2', age: 12, topic: 'การอินทิเกรตทีละส่วน', tags: ['สรุป', 'Integration', 'LIATE'], files: ['Integration-by-Parts-Summary.pdf']
    },
    {
      id: 'calc-surface', type: 'image', title: 'สำรวจกราฟพื้นผิวสามมิติ', image: 'assets/diagrams/surface.svg',
      body: 'เส้นสีน้ำเงินเข้มคือภาพตัดของพื้นผิว z = x² ที่ y = 0 ลองเปลี่ยนค่า y แล้วสังเกตว่าภาพตัดยังเป็นพาราโบลารูปเดิม',
      author: 'u1', age: 2 * day, topic: 'ฟังก์ชันสองตัวแปร', tags: ['กราฟ', 'พื้นผิว', '3D']
    },
    {
      id: 'calc-substitution', type: 'post', title: 'Integration by Substitution',
      body: 'ถ้าพบฟังก์ชันซ้อนและอนุพันธ์ของฟังก์ชันชั้นใน ลองใช้การแทนค่า เช่น ∫2x cos(x²) dx กำหนด u = x² จะได้ du = 2x dx\n\nอินทิกรัลจึงกลายเป็น ∫cos u du = sin u + C และเมื่อแทนกลับจะได้ sin(x²) + C',
      author: 'u1', age: 3 * day, topic: 'การแทนค่าตัวแปร', tags: ['u-substitution', 'Integration'],
      reactions: { u2: 'like', u4: 'helpful' }, replies: [['u4', 2 * day, 'ตัวอย่างนี้ช่วยให้เห็นความเชื่อมโยงกับกฎลูกโซ่เลย ขอบคุณค่ะ']]
    },
    {
      id: 'calc-partial', type: 'post', title: 'Partial Fraction Decomposition',
      body: 'แยกตัวส่วนเป็นตัวประกอบก่อน แล้วเขียน 1 / [x(x + 1)] = A/x + B/(x + 1)\n\nคูณทั้งสองข้างด้วย x(x + 1) จากนั้นแทน x = 0 และ x = −1 ในสมการพหุนาม จะได้ A = 1 และ B = −1 จึงอินทิเกรตแยกเป็นสองพจน์ได้',
      author: 'u5', age: 5 * day, topic: 'การแยกเศษส่วนย่อย', tags: ['เศษส่วนย่อย', 'Partial Fractions'],
      reactions: { u1: 'interesting', u2: 'thanks' }
    },
    {
      id: 'calc-trig', type: 'post', title: 'Trigonometric Substitution',
      body: 'สำหรับ √(a² − x²) เมื่อ a > 0 ให้ลองแทน x = a sin θ และจำกัด θ ไว้ในช่วง −π/2 ถึง π/2 เพื่อให้ cos θ ไม่ติดลบ\n\nพจน์ในรากจึงยุบเหลือ a cos θ อย่าลืมแทน dx ด้วย a cos θ dθ',
      author: 'u2', age: 6 * day, topic: 'การแทนค่าด้วยตรีโกณมิติ', tags: ['ตรีโกณมิติ', 'Substitution'],
      reactions: { u3: 'helpful', u4: 'like' }
    },
    {
      id: 'calc-exam', name: 'เตรียมสอบกลางภาค', author: 'u1', color: '#EA9346',
      description: 'ทวนสูตร ลองทำโจทย์จับเวลา แล้วใช้คำถามท้ายบทตรวจความเข้าใจ',
      items: ['calc-parts-pdf', 'calc-bounds', 'calc-practice', 'calc-check']
    },
    {
      id: 'calc-applications', type: 'post', title: 'Applications of Definite Integrals',
      body: 'พื้นที่ระหว่างกราฟ y = x และ y = x² จาก 0 ถึง 1 หาได้ด้วยการอินทิเกรตกราฟบนลบกราฟล่าง\n\n∫₀¹ (x − x²) dx = 1/2 − 1/3 = 1/6 ตารางหน่วย ลองวาดกราฟก่อนคำนวณเพื่อดูว่าฟังก์ชันไหนอยู่ด้านบน',
      author: 'u4', age: 8 * day, topic: 'การประยุกต์อินทิกรัลจำกัดเขต', tags: ['พื้นที่', 'Definite Integrals'],
      image: 'art:calculus', reactions: { u1: 'thanks', u2: 'like', u3: 'interesting' }
    },
    {
      id: 'calc-bounds', type: 'note', title: 'อย่าลืมเปลี่ยนขอบเขต', color: 'blue',
      body: 'ถ้าแทน u = x² ในอินทิกรัลที่ x วิ่งจาก 1 ถึง 3 ขอบเขตใหม่ของ u จะเป็น 1 ถึง 9',
      author: 'u3', age: 9 * day, topic: 'อินทิกรัลจำกัดเขต', tags: ['Substitution', 'ขอบเขต']
    },
    {
      id: 'calc-practice', type: 'resource', title: 'Midterm Practice Problems',
      body: 'ชุดฝึกก่อนสอบ 8 ข้อ ลองทำโดยไม่เปิดสรุปภายใน 45 นาที',
      author: 'u1', age: 7 * hour, topic: 'ทบทวนกลางภาค', tags: ['สอบกลางภาค', 'แบบฝึกหัด'], files: ['Calculus-II-Midterm-Practice.pdf']
    },
    {
      id: 'calc-check', type: 'post', title: 'โจทย์ทบทวนก่อนสอบ',
      body: 'ลองหาค่า ∫₀¹ x eˣ dx โดยไม่เปิดสูตร แล้วอธิบายว่าทำไมถึงเลือก u = x\n\nคำใบ้คือ เมื่อหาอนุพันธ์ของ x แล้ว พจน์ที่เหลือจะอินทิเกรตง่ายขึ้น',
      author: 'u3', age: 11 * day, topic: 'ทบทวนกลางภาค', tags: ['แบบฝึกหัด', 'By Parts'],
      reactions: { u2: 'interesting', u5: 'helpful' }, replies: [['u5', 10 * day, 'ได้ปริพันธ์ไม่จำกัดเขตเป็น (x − 1)eˣ + C พอแทนขอบเขตแล้วได้ 1 ครับ']]
    },
    {
      id: 'calc-formulas', type: 'resource', title: 'ตารางสูตรอินทิกรัลพื้นฐาน',
      body: 'สูตรฟังก์ชันพหุนาม เอกซ์โพเนนเชียล และตรีโกณมิติ พร้อมช่องเติมตัวอย่างของตัวเอง',
      author: 'u4', age: 19 * day, topic: 'สูตรพื้นฐาน', tags: ['ตารางสูตร', 'Integration'], files: ['Integral-Formula-Sheet.docx']
    }
  ]);

  board('programming', [
    {
      id: 'java-collections', type: 'post', title: 'Java Collections Framework',
      body: 'เลือกโครงสร้างข้อมูลจากสิ่งที่ต้องทำกับข้อมูล ลองนึกถึงระบบยืมหนังสือในห้องสมุด\n\n• List เก็บประวัติการยืมตามลำดับได้ แม้จะยืมเล่มเดิมซ้ำ\n• Set เก็บรายชื่อหนังสือที่เคยอ่านโดยไม่ซ้ำกัน\n• Map ใช้รหัสหนังสือค้นหาชื่อเรื่องได้โดยตรง\n\nถ้าอยากเก็บรายชื่อสมาชิกไม่ซ้ำและยังคงลำดับการสมัคร จะเลือกใช้อะไรดี',
      author: 'u3', age: 35, topic: 'Java Collections', tags: ['Java', 'List', 'Set', 'Map'],
      files: ['LibraryCollections.java'], reactions: { u2: 'like', u4: 'helpful', u5: 'interesting' },
      replies: [
        ['u1', 21, 'ลองใช้ LinkedHashSet เก็บรหัสสมาชิกตามลำดับการสมัครได้ไหมครับ'],
        ['u3', 14, 'ได้เลยครับ เวลาวนลูปอ่านข้อมูลจะยังได้ลำดับที่เพิ่มเข้ามาครั้งแรก']
      ]
    },
    {
      id: 'java-oop', name: 'พื้นฐาน OOP', author: 'u3', color: '#895CE4',
      description: 'เริ่มต้นจากคลาสและออบเจกต์ แล้วฝึกออกแบบพฤติกรรมที่ใช้ร่วมกันได้',
      items: ['java-classes', 'java-encapsulation', 'java-inheritance', 'java-polymorphism', 'java-interfaces']
    },
    {
      id: 'java-comparison', type: 'note', title: 'เทียบข้อความด้วย equals()', color: 'purple',
      body: 'ใช้ .equals() เมื่อต้องการเทียบเนื้อหา String ส่วน == ตรวจว่าสองตัวแปรอ้างถึงออบเจกต์เดียวกันไหม',
      author: 'u2', age: 8 * hour, topic: 'String', tags: ['Java', 'equals']
    },
    {
      id: 'java-stack', type: 'image', title: 'ลำดับการทำงานของ Call Stack', image: 'assets/diagrams/call-stack.svg',
      body: 'เมื่อ main() เรียก factorial(2) การเรียกซ้ำแต่ละครั้งจะเพิ่มเฟรมขึ้นทีละชั้น จากนั้น factorial(0) จะคืนค่า 1 เป็นลำดับแรก',
      author: 'u3', age: 2 * day, topic: 'Recursion', tags: ['Call Stack', 'Java']
    },
    {
      id: 'java-classes', type: 'post', title: 'Classes and Objects',
      body: 'คลาส Book บอกว่าหนังสือมีชื่อเรื่องและผู้เขียน ส่วนออบเจกต์แต่ละตัวเก็บข้อมูลของหนังสือแต่ละเล่ม\n\nลองสร้าง Book สองเล่มด้วย constructor แล้วเปลี่ยนชื่อเล่มแรก สังเกตว่าชื่อของเล่มที่สองเปลี่ยนตามหรือไม่ หากใช้ instance field แยกกัน ข้อมูลจะเป็นอิสระต่อกัน',
      author: 'u1', age: 5 * day, topic: 'พื้นฐาน OOP', tags: ['OOP', 'Java', 'Constructor'],
      files: ['Book.java'], reactions: { u3: 'like', u4: 'thanks' },
      replies: [['u3', 4 * day, 'ลองเปรียบเทียบกับกรณีที่ประกาศชื่อหนังสือเป็น static ด้วยครับ จะเห็นความต่างชัดเจน']]
    },
    {
      id: 'java-source', type: 'resource', title: 'ตัวอย่างคลาส Student',
      body: 'ตัวอย่าง constructor การกำหนด field และเมธอดคืนชื่อเต็มของนักศึกษา',
      author: 'u1', age: 10 * hour, topic: 'Classes and Objects', tags: ['Java', 'OOP', 'Source Code'], files: ['Student.java']
    },
    {
      id: 'java-encapsulation', type: 'post', title: 'Encapsulation',
      body: 'ถ้าจำนวนหนังสือที่ยืมต้องไม่ติดลบ ให้ประกาศจำนวนนี้เป็น private แล้วเขียนเมธอดคืนหนังสือที่ลดจำนวนลงเฉพาะเมื่อยังมีรายการยืมอยู่\n\nการรวมกฎไว้ในคลาสช่วยให้ผู้เรียกเมธอดทุกคนทำตามเงื่อนไขเดียวกันได้',
      author: 'u2', age: 6 * day, topic: 'พื้นฐาน OOP', tags: ['OOP', 'private', 'Java'],
      reactions: { u3: 'helpful', u5: 'thanks' }
    },
    {
      id: 'java-inheritance', type: 'post', title: 'Inheritance',
      body: 'ถ้า EBook เป็นหนังสือชนิดหนึ่ง เราสามารถเขียน class EBook extends Book เพื่อสืบทอดเมธอดที่เข้าถึงได้ แล้วเพิ่มขนาดไฟล์เป็นข้อมูลเฉพาะของ EBook\n\nก่อนใช้ extends ลองอธิบายความสัมพันธ์ในประโยคเดียวดูว่า “A เป็น B ชนิดหนึ่ง” ฟังสมเหตุสมผลไหม',
      author: 'u3', age: 7 * day, topic: 'พื้นฐาน OOP', tags: ['OOP', 'extends', 'Java'],
      reactions: { u1: 'like', u4: 'interesting' }
    },
    {
      id: 'java-practice', name: 'แบบฝึกหัด Java', author: 'u1', color: '#439F89',
      description: 'ตัวอย่างโค้ดสำหรับห้องปฏิบัติการ พร้อมแนวทางตรวจสอบผลลัพธ์',
      items: ['java-source', 'java-collections', 'java-recursion', 'java-testing', 'java-lab']
    },
    {
      id: 'java-polymorphism', type: 'post', title: 'Polymorphism',
      body: 'ลองสร้าง List<Shape> ที่มีทั้ง Circle และ Rectangle แล้วเรียก shape.area() ในลูปเดียวกัน\n\nJava จะเลือกเมธอดที่ override ไว้ตามชนิดจริงของแต่ละออบเจกต์ ทำให้เพิ่มรูปทรงชนิดใหม่ได้โดยไม่ต้องเปลี่ยนลูป',
      author: 'u4', age: 9 * day, topic: 'พื้นฐาน OOP', tags: ['OOP', 'Override', 'Java'],
      reactions: { u2: 'helpful', u5: 'like' }
    },
    {
      id: 'java-interfaces', type: 'post', title: 'Interfaces',
      body: 'กำหนดให้ interface Printable มีเมธอด print() แล้วให้ทั้ง Report และ StudentCard ใช้ implements Printable\n\nเมธอดที่รับ Printable จะสั่งพิมพ์เอกสารทั้งสองแบบได้ โดยแต่ละคลาสเลือกวิธีจัดหน้าของตัวเอง',
      author: 'u3', age: 10 * day, topic: 'พื้นฐาน OOP', tags: ['Java', 'Interface', 'implements'],
      image: 'art:programming', reactions: { u1: 'interesting', u5: 'thanks' }
    },
    {
      id: 'java-exception', type: 'post', title: 'Exception Handling',
      body: 'คำสั่ง Integer.parseInt("abc") จะเกิด NumberFormatException ลองครอบเฉพาะส่วนแปลงข้อมูลด้วย try แล้วใช้ catch เพื่อบอกผู้ใช้ให้กรอกจำนวนเต็มใหม่\n\nควรระบุชนิดข้อผิดพลาดที่คาดว่าจะเกิด เพื่อให้ข้อผิดพลาดอื่นยังตรวจเจอได้',
      author: 'u5', age: 12 * day, topic: 'การจัดการข้อผิดพลาด', tags: ['Java', 'try', 'catch'],
      reactions: { u2: 'like', u3: 'helpful' }
    },
    {
      id: 'java-recursion', type: 'post', title: 'Recursion',
      body: 'ลองไล่ค่า factorial(3) ทีละขั้น จะได้ 3 × factorial(2) และ 3 × 2 × factorial(1) จนถึง factorial(0) = 1\n\nสำหรับจำนวนเต็มไม่ติดลบ ฟังก์ชันจะลดค่า n ลงทีละหนึ่งจนถึงเงื่อนไขหยุด แล้วคืนค่ากลับขึ้นมาทีละชั้น',
      author: 'u1', age: 15 * day, topic: 'ฟังก์ชันเรียกตัวเอง', tags: ['Recursion', 'Base Case', 'Java'],
      files: ['Factorial.java'], reactions: { u3: 'thanks', u4: 'like' }
    },
    {
      id: 'java-testing', type: 'post', title: 'JUnit Testing',
      body: 'ใช้ assertEquals(6, factorial(3)) เพื่อตรวจผลลัพธ์ปกติ แล้วเพิ่ม assertEquals(1, factorial(0)) เพื่อทดสอบเงื่อนไขหยุด\n\nถ้ากำหนดให้ฟังก์ชันปฏิเสธจำนวนลบ ลองใช้ assertThrows ตรวจว่ามีการโยนข้อผิดพลาดตามที่ออกแบบไว้ด้วย',
      author: 'u2', age: 18 * day, topic: 'การทดสอบซอฟต์แวร์', tags: ['JUnit', 'Unit Test', 'Java'],
      files: ['FactorialTest.java'], reactions: { u3: 'like', u5: 'helpful' }
    },
    {
      id: 'java-lab', type: 'resource', title: 'ใบงานระบบยืมหนังสือ',
      body: 'ออกแบบคลาสและเขียนกรณีทดสอบสำหรับการยืม การคืน และการค้นหาหนังสือ',
      author: 'u3', age: 24 * day, topic: 'งานปฏิบัติการ', tags: ['Lab', 'Java', 'OOP'], files: ['Library-Lab.docx']
    },
    {
      id: 'java-reference', type: 'resource', title: 'Java API Reference',
      body: 'ลิงก์ไปยังเอกสารของ Java สำหรับค้นหาคลาส เมธอด และชนิดข้อมูลที่คืนค่า',
      author: 'u5', age: 36 * day, topic: 'เอกสารอ้างอิง', tags: ['Java', 'Javadoc', 'API'],
      files: [{ name: 'Java SE 21 API', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/' }]
    }
  ]);

  board('physics', [
    {
      id: 'physics-field-image', type: 'image', title: 'แผนภาพสนามไฟฟ้า', image: 'assets/diagrams/dipole.svg',
      body: 'ประจุทั้งสองมีขนาดเท่ากันแต่เครื่องหมายตรงข้าม ลูกศรตามเส้นสนามชี้จากประจุบวกไปยังประจุลบ ที่จุดกึ่งกลางสนามจากทั้งสองประจุเสริมกันในทิศเดียวกัน',
      author: 'u4', age: 55, topic: 'สนามไฟฟ้า', tags: ['Electric Field', 'ประจุ', 'เวกเตอร์']
    },
    {
      id: 'physics-field', type: 'post', title: 'สนามไฟฟ้าจากประจุจุด',
      body: 'ขนาดสนามไฟฟ้าจากประจุจุดในสุญญากาศหาได้จาก E = k|Q| / r² เมื่อระยะห่างเพิ่มเป็นสองเท่า ขนาดสนามจึงเหลือหนึ่งในสี่\n\nทิศของสนามพุ่งออกจากประจุบวกและพุ่งเข้าหาประจุลบ',
      author: 'u4', age: day, topic: 'ไฟฟ้าสถิต', tags: ['Electric Field', 'Coulomb'],
      reactions: { u1: 'like', u2: 'helpful', u5: 'thanks' },
      replies: [['u5', 18 * hour, 'ถ้ามีสองประจุ ผมวาดลูกศรแยกแต่ละตัวแล้วค่อยรวมตามแกน x กับ y ครับ']]
    },
    {
      id: 'physics-static', name: 'ไฟฟ้าสถิต', author: 'u4', color: '#199D88',
      description: 'จากกฎของคูลอมบ์ไปจนถึงสนามและศักย์ไฟฟ้า',
      items: ['physics-field-image', 'physics-field', 'physics-potential', 'physics-practice']
    },
    {
      id: 'physics-potential', type: 'note', title: 'สนามกับศักย์ต่างกันอย่างไร', color: 'green',
      body: 'สนามไฟฟ้า E เป็นเวกเตอร์ ต้องคิดทิศทางด้วย ส่วนศักย์ไฟฟ้า V เป็นสเกลาร์ บวกค่าโดยดูเครื่องหมายของประจุ',
      author: 'u1', age: 2 * day, topic: 'ไฟฟ้าสถิต', tags: ['Electric Potential', 'ศักย์ไฟฟ้า']
    },
    {
      id: 'physics-practice', type: 'resource', title: 'โจทย์กฎของคูลอมบ์',
      body: 'แบบฝึกหัดหาแรงลัพธ์จากประจุสามตัวที่มุมของรูปสามเหลี่ยม',
      author: 'u5', age: 4 * day, topic: 'ไฟฟ้าสถิต', tags: ['Coulomb', 'แบบฝึกหัด'], files: ['Coulomb-Practice.pdf']
    },
    {
      id: 'physics-magnetic', type: 'post', title: 'แรงแม่เหล็กบนประจุเคลื่อนที่',
      body: 'ใช้ F = q(v × B) เพื่อหาทิศทางของแรงแม่เหล็ก ถ้าประจุเป็นลบ ทิศแรงจะตรงข้ามกับผลคูณเวกเตอร์ v × B\n\nลองคิดต่อว่าถ้าประจุเคลื่อนที่ขนานกับสนาม จะเกิดแรงแม่เหล็กเท่าไร',
      author: 'u5', age: 5 * day, topic: 'สนามแม่เหล็ก', tags: ['Magnetic Field', 'เวกเตอร์'],
      reactions: { u2: 'helpful', u4: 'like' }, replies: [['u4', 4 * day, 'แรงเป็นศูนย์ค่ะ เพราะมุมระหว่างเวกเตอร์เป็น 0 หรือ 180 องศา']]
    },
    {
      id: 'physics-wave', type: 'note', title: 'คลื่นแม่เหล็กไฟฟ้า', color: 'blue',
      body: 'ในสุญญากาศ c = fλ ถ้าความถี่เพิ่มขึ้นสองเท่า ความยาวคลื่นจะลดลงครึ่งหนึ่ง',
      author: 'u3', age: 8 * day, topic: 'คลื่น', tags: ['EM Wave', 'ความถี่']
    },
    {
      id: 'physics-em', name: 'แม่เหล็กและคลื่น', author: 'u5', color: '#3573E3',
      description: 'ทบทวนผลของสนามแม่เหล็กและสมบัติของคลื่นแม่เหล็กไฟฟ้า',
      items: ['physics-magnetic', 'physics-wave', 'physics-em-slides']
    },
    {
      id: 'physics-em-slides', type: 'resource', title: 'สเปกตรัมแม่เหล็กไฟฟ้า',
      body: 'เปรียบเทียบความถี่และความยาวคลื่นของคลื่นวิทยุ แสง และรังสีเอกซ์',
      author: 'u4', age: 15 * day, topic: 'คลื่น', tags: ['Spectrum', 'EM Wave'], files: ['EM-Spectrum.pptx']
    }
  ]);

  board('circuits', [
    {
      id: 'circuits-kirchhoff', type: 'resource', title: 'กฎของ Kirchhoff และการวิเคราะห์วงจร',
      body: 'สไลด์สรุป KCL และ KVL พร้อมตัวอย่างการตั้งสมการกระแสและแรงดัน',
      author: 'u5', age: 3 * hour, topic: 'กฎของเคอร์ชอฟฟ์', tags: ['Kirchhoff', 'KCL', 'KVL'], files: ['Kirchhoff-Laws.pptx']
    },
    {
      id: 'circuits-node', type: 'post', title: 'Nodal Analysis',
      body: 'เลือกโหนดอ้างอิงให้มีศักย์ 0 V ตั้งชื่อตัวแปรแรงดันที่โหนดอื่น แล้วใช้ KCL เขียนสมการสำหรับแต่ละโหนด\n\nถ้ามีตัวต้านทาน R ต่อระหว่าง A กับ B กระแสที่ไหลจาก A ไป B คือ (Vₐ − Vᵦ) / R',
      author: 'u5', age: 2 * day, topic: 'การวิเคราะห์โหนด', tags: ['KCL', 'Nodal Analysis'],
      reactions: { u1: 'thanks', u4: 'like' }, replies: [['u1', day, 'การกำหนดทิศกระแสออกจากโหนดให้เหมือนกันทุกเส้นช่วยลดปัญหาเรื่องเครื่องหมายได้เยอะครับ']]
    },
    {
      id: 'circuits-basics', name: 'วิเคราะห์วงจรพื้นฐาน', author: 'u5', color: '#DB8446',
      description: 'ทวนกฎพื้นฐาน เลือกทิศทางกระแส แล้วฝึกตั้งสมการตามโหนด',
      items: ['circuits-kirchhoff', 'circuits-signs', 'circuits-node', 'circuits-exercise']
    },
    {
      id: 'circuits-signs', type: 'note', title: 'ถ้าคำนวณกระแสได้ค่าลบ', color: 'yellow',
      body: 'กระแสจริงในแบบจำลองไหลสวนทางกับลูกศรที่เราสมมติไว้ ลองกลับทิศลูกศรแล้วตรวจสมการอีกครั้ง',
      author: 'u4', age: 3 * day, topic: 'กระแสไฟฟ้า', tags: ['KCL', 'เครื่องหมาย']
    },
    {
      id: 'circuits-paths', type: 'image', title: 'เส้นทางในวงจร', image: 'assets/diagrams/nodes.svg',
      body: 'เส้นสีเดียวกันอยู่บนโหนดเดียวกัน ตัวต้านทาน 3 kΩ และ 6 kΩ ต่อขนานกันระหว่างโหนด B กับกราวด์ ลองหาความต้านทานสมมูลแล้วคำนวณแรงดันที่ B',
      author: 'u5', age: 6 * day, topic: 'โหนดและลูป', tags: ['Node', 'Loop']
    },
    {
      id: 'circuits-exercise', type: 'resource', title: 'แบบฝึกหัด Nodal Analysis',
      body: 'ฝึกตั้งระบบสมการสองตัวแปรเพื่อหาแรงดันของแต่ละโหนด',
      author: 'u1', age: 14 * day, topic: 'การวิเคราะห์โหนด', tags: ['KCL', 'แบบฝึกหัด'], files: ['Nodal-Analysis.pdf']
    }
  ]);

  board('math', [
    {
      id: 'math-matrices', type: 'post', title: 'เริ่มต้นคูณเมทริกซ์',
      body: 'ถ้า A มีขนาด 2 × 3 และ B มีขนาด 3 × 4 เราคูณ AB ได้เพราะจำนวนหลักของ A เท่ากับจำนวนแถวของ B ผลลัพธ์มีขนาด 2 × 4\n\nลองหาสมาชิกตำแหน่ง (1, 2) โดยนำแถวแรกของ A มาคูณทีละคู่กับหลักที่สองของ B แล้วบวกผลคูณเข้าด้วยกัน',
      author: 'u2', age: 5 * hour, topic: 'เมทริกซ์', tags: ['Matrix', 'Linear Algebra'],
      reactions: { u1: 'helpful', u3: 'thanks' }, replies: [['u3', 4 * hour, 'ในตัวอย่างนี้สลับเป็น BA ไม่ได้เลย เพราะขนาดด้านในเป็น 4 กับ 2']]
    },
    {
      id: 'math-dot', type: 'note', title: 'Dot product เป็นศูนย์', color: 'pink',
      body: 'ถ้าเวกเตอร์ทั้งคู่ไม่ใช่เวกเตอร์ศูนย์ และ u · v = 0 แสดงว่าเวกเตอร์ทั้งสองตั้งฉากกัน',
      author: 'u5', age: day, topic: 'เวกเตอร์', tags: ['Dot Product', 'Vector']
    },
    {
      id: 'math-linear', name: 'พีชคณิตเชิงเส้น', author: 'u2', color: '#D66F97',
      description: 'รวบรวมหลักการคูณเมทริกซ์ การแก้สมการ และการทำความเข้าใจเวกเตอร์',
      items: ['math-matrices', 'math-determinant', 'math-gauss', 'math-dot', 'math-vectors']
    },
    {
      id: 'math-determinant', type: 'resource', title: 'สรุปสูตร Determinant',
      body: 'วิธีหาดีเทอร์มิแนนต์ของเมทริกซ์ขนาด 2 × 2 และ 3 × 3',
      author: 'u3', age: 4 * day, topic: 'เมทริกซ์', tags: ['Determinant', 'Matrix'], files: ['Determinants.pdf']
    },
    {
      id: 'math-gauss', type: 'post', title: 'Gaussian Elimination',
      body: 'เขียนระบบสมการเป็นเมทริกซ์แต่งเติม จากนั้นใช้การดำเนินการตามแถวเพื่อกำจัดสัมประสิทธิ์ใต้ตำแหน่งนำ\n\nเมื่อได้รูปขั้นบันไดแล้ว ให้เริ่มแก้จากสมการล่างสุดและแทนค่ากลับขึ้นมา',
      author: 'u1', age: 8 * day, topic: 'ระบบสมการเชิงเส้น', tags: ['Gaussian Elimination', 'Matrix'],
      reactions: { u2: 'interesting', u5: 'like' }
    },
    {
      id: 'math-vectors', type: 'image', title: 'เรขาคณิตกับเวกเตอร์', image: 'assets/diagrams/vector.svg',
      body: 'จากจุด A(2, 1) ไปยัง B(8, 4) เราเคลื่อนที่ไปทางขวา 6 หน่วยและขึ้น 3 หน่วย จึงได้เวกเตอร์การกระจัด (6, 3)',
      author: 'u2', age: 20 * day, topic: 'เวกเตอร์', tags: ['Geometry', 'Vector']
    }
  ]);

  return {
    users, workspaces, items, collections, freshBoard:true,
    currentUser: 'u1',
    recentSpaces: ['calculus', 'programming', 'physics'],
    recentItems: ['calc-parts-pdf', 'java-collections', 'physics-field-image', 'calc-parts', 'java-classes'],
    saved: ['java-collections', 'calc-parts', 'physics-field', 'calc-practice', 'math-matrices'],
    views: {}
  };
};
