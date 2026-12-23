export const useShellGetRequest = () => {
  return async (url: string, options?: { headers?: Record<string, string>}) => {
    const uri = new Windows.Foundation.Uri(url);
    const httpClient = new Windows.Web.Http.HttpClient();
    const request = new Windows.Web.Http.HttpRequestMessage(
      Windows.Web.Http.HttpMethod.get,
      uri
    );
    Object.entries(options?.headers || {}).forEach(([key, value]) => {
      request.headers.append(key, value);
    });
    try {
      const response = await httpClient.sendRequestAsync(request);
      const res = await response.content.readAsStringAsync();
      const result = res ? JSON.parse(res) : null;
      httpClient.close();
      return Promise.resolve(result);
    } catch (error) {
      httpClient.close();
      return Promise.resolve(error);
    }
  };
};

export const useShellPostRequest = () => {
  return async (
    url: string,
    config: { mediaType: string; content: string }
  ) => {
    const uri = new Windows.Foundation.Uri(url);
    const httpClient = new Windows.Web.Http.HttpClient();
    const request = new Windows.Web.Http.HttpRequestMessage(
      Windows.Web.Http.HttpMethod.post,
      uri
    );

    request.content = new Windows.Web.Http.HttpStringContent(
      config.content,
      Windows.Storage.Streams.UnicodeEncoding.utf8,
      config.mediaType
    );

    try {
      const response = await httpClient.sendRequestAsync(request);
      if (response.statusCode === 200) {
        const res = await response.content.readAsStringAsync();
        httpClient.close();
        return Promise.resolve(res);
      } else {
        httpClient.close();
        return Promise.reject(response.statusCode);
      }
    } catch (error) {
      httpClient.close();
      return Promise.reject(error);
    }
  };
};
