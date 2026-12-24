import fs from 'node:fs/promises';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { extractSkills } from './matchingService.js';

export async function parseResumeFile(filePath: string, mimeType: string): Promise<{ text: string; parsed: any }> {
  let text = '';
  if (mimeType === 'application/pdf' || filePath.toLowerCase().endsWith('.pdf')) {
    const buf = await fs.readFile(filePath);
    const data = await pdfParse(buf);
    text = data.text || '';
  } else if (mimeType.includes('wordprocessingml') || filePath.toLowerCase().endsWith('.docx')) {
    const buf = await fs.readFile(filePath);
    const result = await mammoth.extractRawText({ buffer: buf });
    text = result.value || '';
  } else {
    text = await fs.readFile(filePath, 'utf-8');
  }
  text = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  const parsed = parseResumeText(text);
  return { text, parsed };
}

export function parseResumeText(text: string) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || '';
  const phone = text.match(/(\+?\d[\d\s().-]{8,}\d)/)?.[0] || '';
  const skills = extractSkills(text);
  const education = lines.filter(l => /(b\.?tech|b\.?e\.?|m\.?tech|bachelor|master|bsc|msc|mba|phd|university|college|degree)/i.test(l)).slice(0, 6);
  const experience = lines.filter(l => /(experience|developer|engineer|company|worked|lead|intern)/i.test(l)).slice(0, 10);
  const projects = lines.filter(l => /(project|built|developed|created|implemented)/i.test(l)).slice(0, 10);
  return { email, phone, skills, education, experience, projects, summary: lines.slice(0, 3).join(' ') };
}
