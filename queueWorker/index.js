const AWS = require("aws-sdk");

const sns = new AWS.SNS();
const dynamo = new AWS.DynamoDB.DocumentClient();

const TOPIC_ARN = process.env.TOPIC_ARN;
const TABLE_NAME = process.env.TABLE_NAME;

exports.handler = async (event) => {
    try {
        for (const record of event.Records) {
            const body = JSON.parse(record.body);

            console.log("Processing:", body.key);

            // Store metadata in DynamoDB
            await dynamo.put({
                TableName: TABLE_NAME,
                Item: {
                    id: body.key,
                    bucket: body.bucket,
                    createdAt: body.timestamp,
                    status: "PROCESSED",
                },
            }).promise();

            // Send notification
            await sns.publish({
                TopicArn: TOPIC_ARN,
                Message: `File processed: ${body.key}`,
            }).promise();
        }

        return { statusCode: 200 };
    } catch (err) {
        console.error(err);
        throw err;
    }
};