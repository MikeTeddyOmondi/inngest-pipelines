export type Events = {
  "user/registered": {
    data: {
      userId: string;
      email: string;
      name: string;
    };
  };
  "email/send": {
    data: {
      to: string;
      subject: string;
      body: string;
    };
  };
  "data/process": {
    data: {
      recordId: string;
      type: string;
      payload: Record<string, any>;
    };
  };
  "report/generate": {
    data: {
      reportId: string;
      userId: string;
      reportType: string;
      dateRange: {
        start: string;
        end: string;
      };
    };
  };
};