---
title: What is a webhook? Explained simply, with examples
description: A webhook lets one system tell another when something happens. Here is how it works, with examples from small businesses and tools like n8n and Make.
---

> A webhook is an automatic message from one system to another. It is sent the moment something happens, for example when a customer pays. That way, the systems do not have to keep asking each other.

## A webhook in plain words

Imagine you are waiting for a parcel. You could walk to the letterbox every ten minutes and look. Or you could get a text message when the parcel arrives.

A webhook is the text message. The system that has the news speaks up itself, the moment something happens.

The other way is called polling. One system asks another, again and again, whether anything has happened. Most of the time, the answer is no.

## How does a webhook work?

A webhook always has three parts:

1. **An event.** Something happens in a system, for example a new order.
2. **An address.** The system that should hear about it has its own web address, called a webhook URL.
3. **A message.** The first system sends the details to that address, usually as a short text in a format called JSON.

When the message arrives, the receiving system can act straight away. It can save the details, send an email or start a longer workflow.

## An example from a small business

Imagine a small online shop that sells coffee. Every order has to go into a spreadsheet, and the customer should get a thank-you email.

Without a webhook, someone copies every order by hand. It takes a few minutes per order, and mistakes are easy to make.

With a webhook, it works like this:

1. The customer pays in the online shop.
2. The shop sends a webhook with the order to an automation tool.
3. The tool adds the order to the spreadsheet and sends the thank-you email.

It all happens within a few seconds, and nobody has to do anything.

The same idea works with AI. A new customer email can be passed to an AI that writes a suggested reply. A person reads and approves the reply before anything is sent.

## Where are webhooks used?

Most modern web services can send webhooks. Some common examples:

- **Online shops** such as Shopify and WooCommerce: a new order or a new customer.
- **Payments** such as Stripe: a payment went through or failed.
- **Forms and bookings:** someone filled in a form or booked a time.
- **Chatbots:** a new message has come in.

We use a webhook ourselves in Telegram. When someone writes to Sali, our AI assistant, Telegram sends the message straight to our server.

## Webhook or API: what is the difference?

An API is like a counter where you can ask questions and get answers. You decide when to ask.

A webhook is the other way round. Here, the system gets in touch with you when something has happened.

Many automations use both. The webhook says that something has happened, and then the workflow fetches more details through the API.

## How to connect a webhook in n8n or Make

You do not need to code to receive a webhook. In no-code tools, it works roughly like this:

1. Create a new workflow that starts with a webhook. In n8n the step is called Webhook, and in Make it is called Custom webhook.
2. Copy the web address that the tool creates.
3. Paste the address into the webhook settings of the service that should send it.
4. Place a test order or fill in a test form, so the tool can see what the details look like.
5. Build the rest of the workflow: what should happen when the message arrives?

## Three things to keep in mind

- **Security.** Keep the webhook address secret, and use a secret key if the service offers one. Then only the right service can send.
- **When the receiver does not answer.** If your tool is down, a message can get lost. Many services try again for a while, but not all of them.
- **Personal data.** A webhook message can contain names and email addresses. Only send the details that the workflow needs.

Our own Telegram webhook only accepts messages with the right secret key. Everything else is turned away at once.

## When do you not need a webhook?

A webhook is a good fit when something should happen straight away. But not everything has to happen within seconds.

If you only want a summary once a day, a scheduled workflow is enough. It fetches the details at a fixed time, for example every morning at eight.

If the service you use cannot send webhooks, a schedule works well too. What matters is that the work gets done, not which technique is used.

## Want to get started?

We often start with one task that repeats every day, such as new orders or bookings. That is where a webhook quickly makes a difference.

Read more about [AI automation](/services/automation), or [book a free 30-minute call](/contact). We are happy to find the first task together with you.

## Common questions

### Do I need to know how to code to use webhooks?

No. In tools like n8n and Make, you connect a webhook by copying and pasting an address. Some help can be useful the first time.

### Do webhooks cost money?

The webhook itself costs nothing. The tool that receives it can cost money, depending on how much you use it.

### Are webhooks secure?

Yes, if they are set up correctly. Keep the address secret, use a secret key and only send the details that are needed.

### Can a webhook send information both ways?

No, a webhook goes one way: from the system where something happens to the system that should react. If the workflow needs more details, it usually uses an API.
