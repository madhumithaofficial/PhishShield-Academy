const fs = require('fs');
const p = require('path').join(__dirname, '../data/questions.json');
const d = JSON.parse(fs.readFileSync(p, 'utf8'));
const cats = {1:'Phishing Basics',2:'Web Security',3:'Web Security',4:'Phishing Basics',5:'Email Security',6:'Web Security',7:'Web Security',8:'Social Engineering',9:'Email Security',10:'Web Security',11:'Social Engineering',12:'Prevention',13:'Prevention',14:'Social Engineering',15:'Social Engineering',16:'Web Security',17:'Email Security',18:'Web Security',19:'Social Engineering',20:'Email Security',21:'Prevention',22:'Web Security',23:'Prevention',24:'Social Engineering',25:'Email Security',26:'Phishing Basics',27:'Phishing Basics',28:'Prevention',29:'Email Security',30:'Prevention'};
d.questions.forEach(q => { q.category = cats[q.id] || 'General'; });
fs.writeFileSync(p, JSON.stringify(d, null, 2));
console.log('Categories added to', d.questions.length, 'questions');
