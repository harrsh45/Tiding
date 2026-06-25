const AWS = require("aws-sdk");

const sqs = new AWS.SQS();

const QUEUE_URL = process.env.QUEUE_URL;

exports.handler = async (event) => {
    try {
        const record = event.Records[0];
        const bucket = record.s3.bucket.name;
        const key = record.s3.object.key;

        console.log("File uploaded:", key);

        // Create message
        const message = {
            bucket,
            key,
            timestamp: new Date().toISOString(),
        };

        // Send to SQS
        await sqs.sendMessage({
            QueueUrl: QUEUE_URL,
            MessageBody: JSON.stringify(message),
        }).promise();

        return {
            statusCode: 200,
            body: "Message sent to queue",
        };
    } catch (err) {
        console.error(err);
        throw err;
    }
};