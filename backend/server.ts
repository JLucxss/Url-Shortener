import Fastify from 'fastify';
import cors from '@fastify/cors';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const fastify = Fastify({ logger: true })

fastify.register(cors)

const mongoUri = process.env.MONGO_URI;

await mongoose.connect(mongoUri!)

const urlSchema = new mongoose.Schema({
    originalUrl: { type: String, required: true},
    shortUrl: { type: String, required: true, unique: true}
})

const Url = mongoose.model('Url', urlSchema);

//shorten api para encurtar a url
//error handling middleware
//uuid
fastify.post('/shorten', async (req, res) => {
    const { originalUrl } = req.body as { originalUrl: string };
    const shortUrl = uuidv4();
    const newUrl = new Url({ originalUrl, shortUrl});
    await newUrl.save();
    return { shortUrl };
})

//redirect api to handle redirection of shortened urls
fastify.get('/:shortUrl', async (req, res) => {
  const { shortUrl } = req.params as { shortUrl: string };
  const url = await Url.findOne({ shortUrl });

  if (url) {
    return res.redirect(url.originalUrl);
  } else {
    return res.status(404).send('URL not found');
  }
})

const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
    console.log("🚀 Server is running on http://localhost:3000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
