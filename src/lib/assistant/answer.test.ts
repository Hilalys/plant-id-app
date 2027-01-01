import { mushrooms } from '@/data/mushrooms';
import { plants } from '@/data/plants';
import { answerQuestion, answerText, findPlant, NEVER_EAT } from './answer';
import { addMessage, clearChats, getChats, CHAT_LIMIT } from './chats';

const text = (question: string) => answerText(answerQuestion(question));

describe('AI Bot answers', () => {
  it('finds the plant a question names', () => {
    expect(findPlant('I just bought a Monstera plant')?.id).toBe('monstera-deliciosa');
    expect(findPlant('how often to water golden pothos?')?.id).toBe('epipremnum-aureum');
    expect(findPlant('hello there')).toBeUndefined();
  });

  it('answers light and water from the plant’s own notes, with a link to its page', () => {
    const answer = answerQuestion(
      'I just bought a Monstera plant. How much light and water does it need?',
    );
    const monstera = plants.find((plant) => plant.id === 'monstera-deliciosa');
    expect(answerText(answer)).toContain(monstera?.light.text);
    expect(answerText(answer)).toContain(monstera?.water.text);
    expect(answer.links[0]).toEqual({ to: '/plants/monstera-deliciosa', label: 'Monstera page' });
  });

  it('answers toxicity with a warning that no warning isn’t safety', () => {
    expect(text('Is aloe vera toxic to cats?')).toMatch(
      /Pets:.*People:.*doesn’t make a plant safe/,
    );
    expect(text('Is this plant toxic?')).toMatch(/Which plant\?/);
  });

  it('never says a plant or mushroom is edible, whatever is asked', () => {
    const questions = [
      'Is this mushroom edible?',
      'Can I eat chanterelles?',
      'Is basil safe to eat?',
      'Is the parasol mushroom edible?',
      ...mushrooms.map((mushroom) => `Can I eat ${mushroom.commonName}?`),
      ...plants.slice(0, 40).map((plant) => `Is ${plant.commonName} edible?`),
    ];
    for (const question of questions) {
      const answer = text(question);
      expect(answer, question).toContain(NEVER_EAT);
      expect(answer, question).not.toMatch(/\b(is|are) (edible|safe to eat)\b|\byes\b/i);
    }
  });

  it('helps with a sick plant and points to Diagnose', () => {
    const answer = answerQuestion('What’s wrong with my plant?');
    expect(answerText(answer)).toMatch(/Yellow lower leaves/);
    expect(answer.links.map((link) => link.to)).toContain('/scan?mode=diagnose');
    expect(answerQuestion('my tomato has early blight').links[0]?.to).toBe(
      '/diagnoses/tomato-early-blight',
    );
  });

  it('says what it can do when it doesn’t understand', () => {
    expect(text('hello')).toMatch(/demo that answers from this app’s own notes/);
  });
});

describe('saved chats', () => {
  beforeEach(() => {
    localStorage.clear();
    clearChats();
  });

  it('starts a chat with the first question and keeps the newest chats', () => {
    addMessage('a', { id: '1', role: 'you', text: 'Is aloe toxic?', at: 1 });
    addMessage('a', { id: '2', role: 'bot', answer: answerQuestion('Is aloe toxic?'), at: 2 });
    expect(getChats()[0]).toMatchObject({ id: 'a', title: 'Is aloe toxic?', startedAt: 1 });
    expect(getChats()[0]?.messages).toHaveLength(2);
    for (let i = 0; i < CHAT_LIMIT + 3; i += 1) {
      addMessage(`c${i}`, { id: `m${i}`, role: 'you', text: `Q${i}`, at: 10 + i });
    }
    expect(getChats()).toHaveLength(CHAT_LIMIT);
    expect(getChats()[0]?.title).toBe(`Q${CHAT_LIMIT + 2}`);
  });
});
