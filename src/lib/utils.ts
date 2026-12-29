export const pathJoin = (path: string, subPath: string) => {
  return (
    '/' + path.split('/').concat(subPath.split('/')).filter(Boolean).join('/')
  )
}
