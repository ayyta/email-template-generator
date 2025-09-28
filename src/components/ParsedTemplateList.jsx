"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const ParsedTemplateList = ({ generatedTemplates }) => {
  const [editableTemplates, setEditableTemplates] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  console.log(generatedTemplates);
  useEffect(() => {
    setEditableTemplates(generatedTemplates);
  }, [generatedTemplates]);

  // Copies the text to the clipboard
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  // Changes the value of a template given an index and field
  const handleInputChange = (index, field, value) => {
    setEditableTemplates((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSendEmail = async (item, saveAsDraft) => {
    console.log("Sending email to:", item);
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: item.email,
        subject: item.subject,
        text: item.body,
        html: item.body,
        saveAsDraft,
      }),
    });

    const data = await response.json();
    if (!data.success) {
      alert('Failed to send email: ' + data.error);
    } else {
      handleNext(); // Go to next card after successful send/draft
    }
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % editableTemplates.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + editableTemplates.length) % editableTemplates.length);
  };

  return (
    <div className="space-y-4">
      {editableTemplates.length > 0 && (
        <div className="space-y-4 flex flex-col items-center">
          <div className="w-full flex justify-center items-center">
            <Button onClick={handlePrev} disabled={editableTemplates.length <= 1} className="mr-2">Prev</Button>
            <div className="w-full max-w-lg">
              <Card key={currentIndex} className="p-4 border border-gray-300 rounded-lg">
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold">Email:</span>
                    <Button onClick={() => handleCopy(editableTemplates[currentIndex].email)}>Copy</Button>
                  </div>
                  <Textarea
                    className="w-full border p-2 rounded"
                    value={editableTemplates[currentIndex].email}
                    onChange={(e) => handleInputChange(currentIndex, "email", e.target.value)}
                  />
                  <div className="flex justify-between items-center">
                    <span className="font-bold">Subject Line:</span>
                    <Button onClick={() => handleCopy(editableTemplates[currentIndex].subject)}>Copy</Button>
                  </div>
                  <Textarea
                    className="w-full border p-2 rounded"
                    value={editableTemplates[currentIndex].subject}
                    onChange={(e) => handleInputChange(currentIndex, "subject", e.target.value)}
                  />
                  <div className="flex justify-between items-center">
                    <span className="font-bold">Parsed Template:</span>
                    <Button onClick={() => handleCopy(editableTemplates[currentIndex].body)}>Copy</Button>
                  </div>
                  <Textarea
                    className="w-full border p-2 rounded"
                    value={editableTemplates[currentIndex].body}
                    onChange={(e) => handleInputChange(currentIndex, "body", e.target.value)}
                  />
                  <Button onClick={() => handleSendEmail(editableTemplates[currentIndex], true)}>Save As Draft</Button>
                  <Button onClick={() => handleSendEmail(editableTemplates[currentIndex], false)}>Send Email</Button>

                </CardContent>
              </Card>
            </div>
            <Button onClick={handleNext} disabled={editableTemplates.length <= 1} className="ml-2">Next</Button>
          </div>
          <div className="text-center text-sm text-gray-500">{currentIndex + 1} / {editableTemplates.length}</div>
        </div>
      )}
    </div>
  );
};

export default ParsedTemplateList;
