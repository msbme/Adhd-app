const RESPONSES = [
  "I hear you. It's okay to feel a bit stuck sometimes. Let's take a tiny breath together. 🌿",
  "You're doing great just by showing up here. What's one small thing we can focus on right now? ✨",
  "Everything feels a bit loud sometimes, doesn't it? Just know that I'm here for you. 🤍",
  "It's totally okay to take it slow. One small step at a time is still progress. ☁️",
  "I'm so proud of you for trying to organize your thoughts. That's a huge first step! 🌿",
  "If things feel overwhelming, remember you don't have to do it all at once. 🤍",
  "You've got this. And if you don't feel like you've got this, that's okay too. I've got you. ✨"
];

export const getCleoResponse = async (history: { role: 'user' | 'model', parts: { text: string }[]}[]) => {
  // Simulate a bit of thinking time
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const randomIndex = Math.floor(Math.random() * RESPONSES.length);
  return RESPONSES[randomIndex];
};
